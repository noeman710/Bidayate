"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";
import { submitArticle } from "@/app/admin/actions";
import { Button } from "@/components/shadcn/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/shadcn/card";
import { FieldError, FieldSet } from "@/components/shadcn/field";
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/shadcn/stepper";
import { title, topicIds, type Locale } from "@/content/routes";
import { articleSteps } from "@/content/staff";
import type { ArticleVersion } from "@/lib/admin/types";
import { articleLimits, articleSections, articleTopics, isSlug, slugFrom } from "@/lib/article-rules";
import type { Post } from "@/lib/backend/types";
import { uuid } from "@/lib/id";
import {
  articleSteps as stepText,
  fill,
  guidance,
  languageNames,
  panel,
  postExamples,
  postLabels,
  translation,
  ui,
} from "@/messages/staff";
import { cn } from "cn";
import { ChoiceField, focusField, LongField, TextField, writing } from "../fields";
import { Message } from "../Page";
import { PhotoUpload } from "../PhotoUpload";
import { drop, useKept } from "../preview";
import { SortableList } from "../SortableList";
import { useWriting } from "../WriteOnce";
import { GooglePreview } from "./GooglePreview";
import { ArticleChecklist, ArticleLanguages, ArticlePreview, type Section } from "./ArticleReview";

type Values = Omit<Post, "id" | "published">;
type Field = (typeof articleSteps)[number]["fields"][number];
type Choice = keyof typeof guidance.choices;
type Written = keyof typeof guidance.post;
type Problems = Partial<Record<Field, string>>;
type State = { values: Values; sections: Section[]; step: number };

const copy = panel.articles;
const last = articleSteps.length - 1;
const stepWith = (field: string) =>
  articleSteps.findIndex(({ fields }) => (fields as readonly string[]).includes(field));

const newSection = (): Section => ({ id: uuid(), heading: "", paragraph: "" });
/** The body as it is stored: a heading, its text on the next line, and a blank line between sections. */
const bodyOf = (sections: Section[]) =>
  sections
    .map(({ heading, paragraph }) => `${heading.trim()}\n${paragraph.trim().replace(/\n\s*\n+/g, "\n")}`.trim())
    .filter(Boolean)
    .join("\n\n");

const begin = (locale: Locale): State => ({
  step: 0,
  // The same on the server and in the browser; later sections get a random id.
  sections: [{ id: "first", heading: "", paragraph: "" }],
  values: {
    locale,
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
  },
});
/** An existing article opens on its last step, which shows everything at once. */
const open = (post: Post): State => ({
  step: last,
  values: post,
  sections: articleSections(post.body).map((section, i) => ({ id: `section-${i}`, ...section })),
});

/** Mirrors the server rules so each problem appears beside its field. A draft only needs a title. */
function validate(values: Values, sections: Section[], publish = true): Problems {
  const found: Problems = {};
  for (const { fields } of articleSteps)
    for (const field of fields) {
      const value = String(values[field] || "").trim();
      if (field === "body") {
        if (publish && sections.some(({ heading, paragraph }) => !heading.trim() || !paragraph.trim()))
          found.body = ui.invalidBody;
      } else if (value) {
        if (field === "slug" && !isSlug(value)) found.slug = ui.invalidSlug;
      } else if (field === "title") found.title = guidance.post.title.error;
      else if (publish)
        found[field] =
          field in guidance.choices
            ? guidance.choices[field as Choice].error
            : guidance.post[field as Exclude<Written, "title">].publish;
    }
  return found;
}

/** Writing an article step by step, in one language. The stepper is Origin UI's (see docs/credits.md). */
export function ArticleEditor({
  post,
  services,
  versions = [],
  main = true,
  canTranslate,
  stamp,
}: {
  post?: Post;
  services: number[];
  versions?: ArticleVersion[];
  /** False for a translation of an article written in another language. */
  main?: boolean;
  canTranslate: boolean;
  /** Names the web address when the title has no Latin letters. */
  stamp: string;
}) {
  const key = post ? `article-${post.id}-${post.updatedAt ?? ""}` : "article-new";
  const [preferred, prefer] = useWriting();
  // A new article is kept while staff look at another screen.
  const [{ values: typed, sections, step }, keep] = useKept<State>(key, post ? open(post) : begin(preferred));
  const [problems, setProblems] = useState<Problems>({});
  // Off when a person wrote the other languages, so a small correction never replaces their work.
  const [translate, setTranslate] = useState(
    main && versions.every((version) => version.automatic || version.id === post?.id),
  );
  const [target, setTarget] = useState<{ field?: string }>();
  const [unsaved, setUnsaved] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // Empty details follow the title.
  const autoSlug = slugFrom(typed.title, `${typed.topic || "article"}-${stamp}`);
  const values: Values = {
    ...typed,
    body: bodyOf(sections),
    seoTitle: typed.seoTitle.trim() || typed.title,
    slug: typed.slug.trim() || (typed.title.trim() && autoSlug),
  };
  const missing = validate(values, sections);
  const language = writing(values.locale);
  const { id, fields } = articleSteps[step];

  function go(next: number, field?: string) {
    keep({ values: typed, sections, step: next });
    setTarget({ field });
  }
  const [error, submit, pending] = useActionState(async (_: string, data: FormData) => {
    const result = await submitArticle(post?.id ?? null, "", data);
    if ([ui.invalidSlug, ui.duplicateSlug].includes(result)) {
      setProblems({ slug: result });
      go(stepWith("slug"), "slug");
    }
    return result;
  }, "");

  // After changing step, move to the field that needs attention or to the title of the step.
  useEffect(() => {
    if (!target) return;
    if (target.field) focusField(form.current, target.field);
    else form.current?.querySelector<HTMLElement>("[data-step-title]")?.focus();
  }, [target]);
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  function change(patch: Partial<Values>, nextSections = sections) {
    keep({ values: { ...typed, ...patch }, sections: nextSections, step });
    setUnsaved(true);
    const fixed = Object.keys(patch);
    if (nextSections !== sections) fixed.push("body");
    if (fixed.some((field) => problems[field as Field]))
      setProblems(Object.fromEntries(Object.entries(problems).filter(([field]) => !fixed.includes(field))));
  }
  const edit = (section: string, patch: Partial<Section>) =>
    change(
      {},
      sections.map((old) => (old.id === section ? { ...old, ...patch } : old)),
    );

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent = button?.value ?? "next";
    const found =
      intent === "next"
        ? (Object.fromEntries(fields.flatMap((field) => (missing[field] ? [[field, missing[field]]] : []))) as Problems)
        : validate(values, sections, intent === "publish");
    setProblems(found);
    const [first] = Object.keys(found);
    if (first) return go(stepWith(first), first);
    if (intent === "next") return go(step + 1);
    const data = new FormData();
    for (const [name, value] of Object.entries({ ...values, intent, translate: translate ? "on" : "off" }))
      data.set(name, String(value ?? ""));
    if (!post) drop(key);
    setUnsaved(false);
    startTransition(() => submit(data));
  }

  function control(name: Exclude<Written, "body">) {
    const said = guidance.post[name];
    return {
      name,
      label: postLabels[name],
      value: typed[name],
      maxLength: articleLimits[name],
      autoComplete: "off",
      placeholder: name === "slug" ? autoSlug : postExamples[values.locale][name],
      hint: "hint" in said ? said.hint : name === "sources" ? ui.sourcesHint : undefined,
      error: problems[name],
      ...language,
      onChange: (value: string) => change({ [name]: value }),
    };
  }
  const choice = (name: "topic" | "service", options: Record<string, string>) => (
    <ChoiceField
      name={name}
      label={postLabels[name]}
      options={options}
      value={String(typed[name] || "")}
      placeholder={guidance.choices[name].placeholder}
      error={problems[name]}
      onChange={(value) => change({ [name]: name === "service" ? Number(value) : value })}
    />
  );
  const firstOpen = sections.find(({ heading, paragraph }) => !heading.trim() || !paragraph.trim());

  return (
    <form ref={form} noValidate onSubmit={onSubmit} className="flex max-w-5xl flex-col gap-6">
      <Stepper value={step} onValueChange={(next) => go(next)} role="group" aria-label={ui.editPost}>
        {articleSteps.map((item, i) => {
          const done = i < last && !item.fields.some((field) => missing[field]);
          return (
            <StepperItem key={item.id} step={i} completed={done} className={cn(i < last && "flex-1")}>
              <StepperTrigger
                data-step={item.id}
                aria-current={i === step ? "step" : undefined}
                className="max-sm:gap-0"
              >
                <StepperIndicator number={i + 1} />
                <StepperTitle className={cn("max-lg:sr-only", i !== step && "text-muted-foreground")}>
                  {stepText[item.id].title}
                </StepperTitle>
              </StepperTrigger>
              {i < last && <StepperSeparator className="mx-2 sm:mx-3" />}
            </StepperItem>
          );
        })}
      </Stepper>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            <h2 tabIndex={-1} data-step-title className="outline-none">
              {stepText[id].title}
              <span className="sr-only">, {fill(copy.stepOf, { step: step + 1, total: articleSteps.length })}</span>
            </h2>
          </CardTitle>
          <CardDescription>{stepText[id].lead}</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldSet disabled={pending} className="min-w-0">
            {error && !problems.slug && <Message tone="error">{error}</Message>}
            {id === "start" && (
              <>
                <ChoiceField
                  name="locale"
                  label={translation.write}
                  hint={
                    main
                      ? translation.writeLead
                      : fill(translation.correcting, { language: languageNames[values.locale] })
                  }
                  options={languageNames}
                  value={typed.locale}
                  disabled={Boolean(post)}
                  onChange={(value) => {
                    prefer(value as Locale);
                    change({ locale: value as Locale });
                  }}
                />
                <TextField {...control("title")} />
                <div className="grid gap-6 sm:grid-cols-2">
                  {choice(
                    "topic",
                    Object.fromEntries(articleTopics.map((name) => [name, title("en", topicIds[name])])),
                  )}
                  {choice("service", Object.fromEntries(services.map((service) => [service, title("en", service)])))}
                </div>
              </>
            )}
            {id === "write" && (
              <>
                <SortableList
                  items={sections}
                  name={(section) => section.heading || nameOf(sections, section)}
                  onChange={(next) => change({}, next)}
                  className="gap-3 [&>li]:bg-background [&>li]:p-4"
                >
                  {(section) => (
                    <div className="flex min-w-0 flex-1 flex-col gap-4">
                      <TextField
                        label={copy.heading}
                        value={section.heading}
                        placeholder={sectionExample(values.locale)[0]}
                        data-field={section === (firstOpen ?? sections[0]) ? "body" : undefined}
                        {...language}
                        onChange={(heading) => edit(section.id, { heading })}
                      />
                      <LongField
                        label={copy.text}
                        rows={5}
                        value={section.paragraph}
                        placeholder={sectionExample(values.locale)[1]}
                        {...language}
                        onChange={(paragraph) => edit(section.id, { paragraph })}
                      />
                      {sections.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="self-end text-destructive hover:text-destructive"
                          aria-label={fill(copy.removeSection, { number: sections.indexOf(section) + 1 })}
                          onClick={() =>
                            change(
                              {},
                              sections.filter((old) => old !== section),
                            )
                          }
                        >
                          <Trash2 aria-hidden />
                          {fill(copy.removeSection, { number: "" }).trim()}
                        </Button>
                      )}
                    </div>
                  )}
                </SortableList>
                <FieldError>{problems.body}</FieldError>
                <Button
                  type="button"
                  variant="secondary"
                  className="self-start"
                  onClick={() => change({}, [...sections, newSection()])}
                >
                  <Plus aria-hidden />
                  {copy.addSection}
                </Button>
                <LongField {...control("description")} rows={3} />
                <LongField {...control("sources")} rows={2} />
              </>
            )}
            {id === "photo" && (
              <>
                <PhotoUpload
                  name="cover"
                  label={postLabels.cover}
                  value={typed.cover}
                  error={problems.cover}
                  onChange={(cover) => change({ cover })}
                />
                <TextField {...control("alt")} />
              </>
            )}
            {id === "seo" && (
              <>
                <GooglePreview post={values} onSummary={() => go(stepWith("description"), "description")} />
                <TextField {...control("seoTitle")} placeholder={typed.title} hint={copy.autoTitle} />
                <TextField
                  {...control("slug")}
                  hint={fill(copy.autoSlug, { slug: autoSlug })}
                  dir="ltr"
                  lang="en"
                  spellCheck={false}
                  autoCapitalize="none"
                />
              </>
            )}
            {id === "review" && (
              <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <ArticlePreview post={values} sections={sections} />
                <div className="flex flex-col gap-4 max-lg:order-first">
                  <ArticleChecklist
                    steps={articleSteps.slice(0, last).map((item) => ({
                      title: stepText[item.id].title,
                      missing: item.fields.filter((field) => missing[field]).length,
                    }))}
                    onOpen={(next) => go(next)}
                  />
                  <ArticleLanguages
                    locale={values.locale}
                    versions={versions}
                    main={main}
                    connected={canTranslate}
                    translate={translate}
                    onTranslate={setTranslate}
                  />
                </div>
              </div>
            )}
          </FieldSet>
        </CardContent>
      </Card>

      {/* The main button comes first so that Enter uses it, and is shown last. */}
      <div className="flex flex-row-reverse flex-wrap items-center justify-start gap-2">
        {step < last ? (
          <Button type="submit" value="next" disabled={pending}>
            {copy.next}
            <ArrowRight aria-hidden />
          </Button>
        ) : (
          <Button type="submit" value="publish" disabled={pending}>
            {pending ? ui.pending : post?.published ? ui.update : ui.publish}
          </Button>
        )}
        {!post?.published && (
          <Button type="submit" value="draft" variant="secondary" disabled={pending}>
            {ui.save}
          </Button>
        )}
        {step > 0 && (
          <Button type="button" variant="ghost" className="mr-auto" disabled={pending} onClick={() => go(step - 1)}>
            <ArrowLeft aria-hidden />
            {copy.back}
          </Button>
        )}
      </div>
    </form>
  );
}

const nameOf = (sections: Section[], section: Section) => fill(copy.section, { number: sections.indexOf(section) + 1 });
/** The example of a section's title and text, in the language being written. */
const sectionExample = (l: Locale) => postExamples[l].body.split("\n");
