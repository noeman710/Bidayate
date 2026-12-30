"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { locales } from "@/content/routes";
import { serviceIds } from "@/content/services";
import { covers, paths, sections, topics, ui, type Notice } from "@/components/admin/content";
import { backend } from "@/lib/backend";
import { cookieOptions, currentStaff, staffAreaOpen, recoveryName, requireStaff, sessionName } from "./auth";

function feedback(path: string, notice: Notice): never {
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
  if (await currentStaff()) redirect(paths.inbox);
  const login = mode === "login";
  const name = login ? sessionName : recoveryName;
  const maxAge = login ? 8 * 3600 : 600;
  const token = await backend.access.issue(String(data.get("account")), login ? "session" : "recovery", maxAge);
  if (!token) feedback(login ? paths.login : paths.forgot, "inactive");
  await clearCookie(name);
  jar.set(name, token, { ...cookieOptions, maxAge });
  if (login) feedback(paths.inbox, "signedIn");
  redirect(`${paths.forgot}?ready=1`);
}

export async function signOut() {
  await clearCookie(sessionName);
  await clearCookie(recoveryName);
  feedback(paths.login, "signedOut");
}

export async function filterInbox(data: FormData) {
  const { token } = await requireStaff();
  const field = (key: string) =>
    String(data.get(key) ?? "")
      .trim()
      .slice(0, 150);
  await backend.access.setFilters(
    token,
    data.get("clear")
      ? null
      : {
          search: field("search"),
          purpose: field("purpose"),
          language: field("language"),
          date: field("date"),
          status: field("status"),
        },
  );
  revalidatePath(paths.inbox);
  redirect(paths.inbox);
}

export async function mark(id: string, unread: boolean) {
  await requireStaff();
  if (!(await backend.submissions.mark(id, unread))) feedback(paths.inbox, "missing");
  revalidatePath(paths.inbox);
  revalidatePath(paths.submission(id));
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

const text = (limit: number) => z.string().trim().max(limit);
const article = z.object({
  locale: z.enum(locales),
  title: text(200).min(1),
  slug: text(140)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    .refine((slug) => slug !== "category"),
  topic: z.enum(topics),
  cover: z.enum(covers),
  service: z.coerce
    .number()
    .int()
    .refine((id) => serviceIds.includes(id)),
  alt: text(500),
  body: text(40000),
  sources: text(2000),
  seoTitle: text(200),
  description: text(500),
  intent: z.enum(["publish", "draft"]),
});

export async function submitArticle(id: string | null, _previous: string, data: FormData) {
  await requireStaff();
  const fields = Object.fromEntries(data);
  const nextId = id ?? randomUUID();
  if (fields.intent === "draft" && !String(fields.slug).trim()) fields.slug = `draft-${nextId}`;
  fields.body = String(fields.body).replace(/\r\n?/g, "\n");
  const result = article.safeParse(fields);
  if (!result.success) {
    return result.error.issues.some((issue) => issue.path[0] === "slug") ? ui.invalidSlug : ui.invalidPost;
  }
  const { intent, ...post } = result.data;
  const published = intent === "publish";
  if (published && Object.values(post).includes("")) return ui.required;
  if (published && sections(post.body).some((part) => !part.heading || !part.paragraph)) return ui.invalidBody;
  const status = await backend.posts.save({ ...post, id: nextId, published }, !id);
  if (status === "duplicate") return ui.duplicateSlug;
  if (status === "missing") feedback(paths.blog, "missing");
  revalidatePath("/", "layout");
  feedback(paths.edit(nextId), published ? "published" : "draft");
}

export async function unpublish(id: string) {
  await requireStaff();
  const post = (await backend.posts.all()).find((item) => item.id === id);
  if (!post || (await backend.posts.save({ ...post, published: false }, false)) !== "saved")
    feedback(paths.blog, "missing");
  revalidatePath("/", "layout");
  feedback(paths.edit(id), "unpublished");
}

export async function destroyArticle(id: string) {
  await requireStaff();
  if (!(await backend.posts.all()).some((item) => item.id === id)) feedback(paths.blog, "missing");
  await backend.posts.remove(id);
  revalidatePath("/", "layout");
  feedback(paths.blog, "deleted");
}
