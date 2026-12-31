"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { paths } from "@/content/staff";
import { articleSchema, draftSchema, isBodyComplete } from "@/lib/article-rules";
import { backend } from "@/lib/backend";
import type { Post } from "@/lib/backend/types";
import {
  cookieOptions,
  currentStaff,
  recoveryName,
  recoverySeconds,
  requireStaff,
  sessionName,
  sessionSeconds,
  staffAreaOpen,
} from "./auth";
import { ui, type NoticeKey } from "@/messages/staff";

function feedback(path: string, notice: NoticeKey): never {
  redirect(`${path}?notice=${notice}`);
}

async function clearCookie(name: string) {
  const jar = await cookies();
  await backend.access.revoke(jar.get(name)?.value ?? "");
  jar.set(name, "", { ...cookieOptions, maxAge: 0 });
}

export async function accessAction(mode: "login" | "forgot" | "reset", data: FormData) {
  if (!(await staffAreaOpen())) redirect(paths.login);
  const jar = await cookies();
  if (mode === "reset") {
    const success = await backend.access.completeRecovery(jar.get(recoveryName)?.value ?? "");
    await clearCookie(recoveryName);
    if (!success) feedback(paths.reset, "expired");
    feedback(paths.login, "reset");
  }
  if (await currentStaff()) redirect(paths.overview);
  const login = mode === "login";
  const name = login ? sessionName : recoveryName;
  const maxAge = login ? sessionSeconds : recoverySeconds;
  // Simulated: only the email address is looked up. Check the password here once accounts have one.
  const email = String(data.get("email")).trim().toLowerCase();
  const account = (await backend.staff.list()).find((person) => person.email.toLowerCase() === email);
  const token = account && (await backend.access.issue(account.id, login ? "session" : "recovery", maxAge));
  if (!token) feedback(login ? paths.login : paths.forgot, "inactive");
  await clearCookie(name);
  jar.set(name, token, { ...cookieOptions, maxAge });
  if (login) redirect(paths.overview);
  redirect(`${paths.forgot}?ready=1`);
}

export async function signOut() {
  await clearCookie(sessionName);
  await clearCookie(recoveryName);
  feedback(paths.login, "signedOut");
}

export async function mark(id: string, unread: boolean) {
  await requireStaff();
  if (!(await backend.submissions.mark(id, unread))) feedback(paths.inbox, "missing");
  revalidatePath(paths.overview, "layout");
}

export async function invite(data: FormData) {
  await requireStaff(true);
  const email = z
    .email()
    .max(254)
    .safeParse(String(data.get("email")).trim().toLowerCase());
  const role = z.enum(["super", "editor"]).safeParse(data.get("role"));
  if (!email.success || !role.success) feedback(paths.admins, "invalid");
  const created = await backend.staff.invite(email.data, role.data);
  revalidatePath(paths.admins);
  feedback(paths.admins, created ? "invited" : "duplicate");
}

export async function remove(id: string) {
  await requireStaff(true);
  const removed = await backend.staff.remove(id);
  revalidatePath(paths.admins);
  feedback(paths.admins, removed ? "removed" : "protected");
}

export async function restore() {
  await requireStaff(true);
  await backend.reset?.();
  await clearCookie(sessionName);
  await clearCookie(recoveryName);
  revalidatePath("/", "layout");
  feedback(paths.login, "restored");
}

/** The other languages of an article. All versions share a slug. */
const versionsOf = async (post: Post) =>
  (await backend.posts.all()).filter((other) => other.slug === post.slug && other.id !== post.id);

export async function submitArticle(id: string | null, _previous: string, data: FormData) {
  await requireStaff();
  const fields = Object.fromEntries(data);
  const nextId = id ?? randomUUID();
  if (fields.intent === "draft" && !String(fields.slug).trim()) fields.slug = `draft-${nextId}`;
  fields.body = String(fields.body).replace(/\r\n?/g, "\n");
  const published = fields.intent !== "draft";
  const result = (published ? articleSchema : draftSchema).safeParse(fields);
  if (!result.success) {
    return result.error.issues.some((issue) => issue.path[0] === "slug") ? ui.invalidSlug : ui.invalidPost;
  }
  const post = result.data;
  if (published && Object.values(post).includes("")) return ui.required;
  if (published && !isBodyComplete(post.body)) return ui.invalidBody;
  const before = id ? await backend.posts.get(id) : undefined;
  const versions = before ? await versionsOf(before) : [];
  const family = new Set([nextId, ...versions.map((version) => version.id)]);
  if ((await backend.posts.all()).some((other) => other.slug === post.slug && !family.has(other.id)))
    return ui.duplicateSlug;
  const status = await backend.posts.save(
    { ...post, id: nextId, published, translatedFrom: before?.translatedFrom },
    !id,
  );
  if (status === "duplicate") return ui.duplicateSlug;
  if (status === "missing") feedback(paths.blog, "missing");
  // What is not text is the same in every language. A version that was online before goes back online.
  const { topic, cover, service, slug } = post;
  for (const version of versions)
    await backend.posts.save(
      { ...version, topic, cover, service, slug, published: published && Boolean(version.publishedAt) },
      false,
    );
  let notice: NoticeKey = published ? "published" : "draft";
  if (published && fields.translate === "on" && backend.posts.translate) {
    // The article is already saved, so a failed translation loses nothing.
    try {
      await backend.posts.translate(nextId);
      notice = "translated";
    } catch (error) {
      console.error("Translation failed.", error);
      notice = "untranslated";
    }
  }
  revalidatePath("/", "layout");
  feedback(paths.edit(nextId), notice);
}

export async function unpublish(id: string) {
  await requireStaff();
  const post = await backend.posts.get(id);
  if (!post) feedback(paths.blog, "missing");
  for (const version of [post, ...(await versionsOf(post))])
    await backend.posts.save({ ...version, published: false }, false);
  revalidatePath("/", "layout");
  feedback(paths.edit(id), "unpublished");
}

export async function destroyArticle(id: string) {
  await requireStaff();
  const post = await backend.posts.get(id);
  if (!post) feedback(paths.blog, "missing");
  for (const version of [post, ...(await versionsOf(post))]) await backend.posts.remove(version.id);
  revalidatePath("/", "layout");
  feedback(paths.blog, "deleted");
}
