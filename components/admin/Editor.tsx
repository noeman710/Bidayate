"use client";

import Image from "next/image";
import { useActionState, useRef, useState, type FormEvent } from "react";
import { submitArticle } from "@/app/admin/actions";
import { languages, title, topicIds } from "@/content/routes";
import type { Post } from "@/lib/backend/types";
import { covers, guidance, photo, postExamples, postLabels, sections, topics, ui } from "./content";
import { focusField, Modal, Submit } from "./Dialogs";
import { TextareaField, TextField } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";

type Values = Omit<Post, "id" | "published">;
type Choice = keyof typeof guidance.choices;
type Written = keyof typeof guidance.post;
type Problems = Partial<Record<keyof Values, string>>;

// The language follows the workspace; every other choice starts empty.
const empty: Values = {
  locale: "en",
  title: "",
  slug: "",
  topic: "",
  service: 0,
  cover: "",
  alt: "",
  body: "",
  sources: "",
  seoTitle: "",
  description: "",
};
const order: (keyof Values)[] = [
  "locale",
  "topic",
  "title",
  "slug",
  "cover",
  "alt",
  "body",
  "sources",
  "service",
  "seoTitle",
  "description",
];
const hints: Partial<Record<Written, string>> = { slug: ui.slugHint, body: ui.bodyHint, sources: ui.sourcesHint };

/** Mirrors the server rules so each problem appears beside its field. */
function validate(values: Values, publish: boolean): Problems {
  const found: Problems = {};
  for (const key of order) {
    const value = String(values[key] || "").trim();
    if (key in guidance.choices) {
      if (!value) found[key] = guidance.choices[key as Choice].error;
    } else if (!value) {
      if (key === "title") found.title = guidance.post.title.error;
      else if (publish) found[key] = guidance.post[key as Written].publish;
    } else if (key === "slug" && (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) || value === "category")) {
      found.slug = ui.invalidSlug;
    } else if (key === "body" && publish && sections(value).some((part) => !part.heading || !part.paragraph)) {
      found.body = ui.invalidBody;
    }
  }
  return found;
}

export function Editor({ post, services }: { post?: Post; services: number[] }) {
  const [values, setValues] = useState<Values>(post ?? empty);
  const [problems, setProblems] = useState<Problems>({});
  const [publishing, setPublishing] = useState(false);
  const [dismissed, setDismissed] = useState("");
  const [error, action, pending] = useActionState(async (previous: string, data: FormData) => {
    const result = await submitArticle(post?.id ?? null, previous, data);
    setDismissed("");
    return result;
  }, "");
  const form = useRef<HTMLFormElement>(null);
  const dir = values.locale === "ar" ? "rtl" : "ltr";
  const language = { lang: values.locale, dir };
  const serverField: keyof Values | undefined =
    error === dismissed
      ? undefined
      : [ui.invalidSlug, ui.duplicateSlug].includes(error)
        ? "slug"
        : error === ui.invalidBody
          ? "body"
          : undefined;
  const problem = (name: keyof Values) => problems[name] ?? (serverField === name ? error : undefined);

  function update(name: keyof Values, value: string | number) {
    const next = { ...values, [name]: value };
    setValues(next);
    if (serverField === name) setDismissed(error);
    if (problems[name] && !validate(next, publishing)[name]) setProblems({ ...problems, [name]: undefined });
  }
  function check(event: FormEvent<HTMLFormElement>) {
    const publish = ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value !== "draft";
    const found = validate(values, publish);
    setPublishing(publish);
    setProblems(found);
    const first = Object.keys(found)[0];
    if (!first) return;
    event.preventDefault();
    focusField(form.current, first);
  }

  function control(name: Written) {
    const copy = guidance.post[name];
    return {
      name,
      label: postLabels[name],
      value: values[name],
      autoComplete: "off",
      placeholder: name === "slug" ? guidance.post.slug.placeholder : postExamples[values.locale][name],
      hint: "hint" in copy ? copy.hint : hints[name],
      error: problem(name),
      ...(name === "title" ? { required: true, marker: "required" as const } : {}),
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        update(name, event.currentTarget.value),
      onBlur: (event: React.FocusEvent) => {
        if (name !== "slug" || (event.relatedTarget as Element | null)?.closest(".action")) return;
        const slug = validate(values, false).slug;
        if (slug) setProblems({ ...problems, slug });
      },
    };
  }
  function choice(name: Choice, options: Record<string, string>) {
    const copy: { placeholder: string; hint?: string } = guidance.choices[name];
    return (
      <Select
        l="en"
        name={name}
        label={postLabels[name]}
        options={options}
        value={String(values[name] || "")}
        submit
        disabled={pending}
        required
        marker="required"
        placeholder={copy.placeholder}
        hint={copy.hint}
        error={problem(name)}
        onChange={(value) => update(name, name === "service" ? Number(value) : value)}
      />
    );
  }
  return (
    <form ref={form} action={action} className="stack staff-sections" noValidate onSubmit={check}>
      <p>{ui.required}</p>
      <fieldset className="staff-fields" disabled={pending}>
        {choice("locale", languages)}
        {choice("topic", Object.fromEntries(topics.map((key) => [key, title("en", topicIds[key])])))}
        <TextField {...control("title")} {...language} maxLength={200} />
        <TextField {...control("slug")} dir="ltr" maxLength={140} spellCheck={false} autoCapitalize="none" />
        {choice("cover", Object.fromEntries(covers.map((key) => [key, key])))}
        <TextField {...control("alt")} {...language} maxLength={500} />
        <TextareaField {...control("body")} {...language} wrapper="staff-full" rows={10} maxLength={40000} />
        <TextareaField {...control("sources")} {...language} maxLength={2000} />
        {choice("service", Object.fromEntries(services.map((id) => [id, title("en", id)])))}
        <TextField {...control("seoTitle")} {...language} maxLength={200} />
        <TextareaField {...control("description")} {...language} maxLength={500} />
      </fieldset>
      {error && error !== dismissed && !serverField && <Notice tone="error">{error}</Notice>}
      <div className="actions">
        <Submit name="intent" value="publish">
          {post?.published ? ui.update : ui.publish}
        </Submit>
        {!post?.published && (
          <Submit secondary name="intent" value="draft">
            {ui.save}
          </Submit>
        )}
        <Modal label={ui.preview}>
          <article {...language} className="stack">
            <h2>{values.title || ui.untitled}</h2>
            <p>{values.description}</p>
            {values.cover && <Image src={photo(values.cover)} alt={values.alt} width={960} height={540} />}
            {sections(values.body).map(({ heading, paragraph }, i) => (
              <section key={i}>
                <h3>{heading}</h3>
                <p>{paragraph}</p>
              </section>
            ))}
            <p>{values.sources}</p>
          </article>
        </Modal>
      </div>
    </form>
  );
}
