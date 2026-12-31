import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/shadcn/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/shadcn/card";
import { photoSrc } from "@/content/photos";
import { locales, type Locale } from "@/content/routes";
import { paths } from "@/content/staff";
import type { ArticleVersion } from "@/lib/admin/types";
import type { Post } from "@/lib/backend/types";
import { fill, languageNames, panel, translation as copy, ui } from "@/messages/staff";
import { SwitchField, writing } from "../fields";
import { Message, Status, type Tone } from "../Page";
import { otherLanguages } from "../WriteOnce";

export type Section = { id: string; heading: string; paragraph: string };

/** The article as visitors will read it. */
export function ArticlePreview({ post, sections }: { post: Omit<Post, "id" | "published">; sections: Section[] }) {
  return (
    <article {...writing(post.locale)} className="flex flex-col gap-5 rounded-2xl bg-background p-6 sm:p-8">
      <h3 className="text-3xl font-medium text-balance">{post.title || ui.untitled}</h3>
      <p className="text-lg text-muted-foreground">{post.description}</p>
      {post.cover && (
        <Image
          src={photoSrc(post.cover)}
          alt={post.alt}
          width={960}
          height={540}
          className="aspect-video rounded-2xl object-cover"
        />
      )}
      {sections.map(({ id, heading, paragraph }) => (
        <section key={id} className="flex flex-col gap-2">
          <h4 className="text-xl font-medium">{heading}</h4>
          <p className="whitespace-pre-line">{paragraph}</p>
        </section>
      ))}
      <p className="text-sm text-muted-foreground">{post.sources}</p>
    </article>
  );
}

/** What happens to each language when the article is published. */
export function ArticleLanguages({
  locale,
  versions,
  main,
  connected,
  translate,
  onTranslate,
}: {
  locale: Locale;
  versions: ArticleVersion[];
  /** False while correcting a translation. */
  main: boolean;
  /** Whether the backend can translate. */
  connected: boolean;
  translate: boolean;
  onTranslate: (translate: boolean) => void;
}) {
  const follows = main && connected && translate;
  const state = (l: Locale, version?: ArticleVersion): [Tone, string] => {
    if (l === locale) return ["green", copy.source];
    if (follows) return ["blue", copy.next];
    if (version) return version.published ? ["green", copy.online] : ["yellow", copy.draft];
    return main && translate ? ["yellow", copy.waiting] : ["quiet", copy.off];
  };
  return (
    <Panel title={copy.list}>
      <ul className="flex flex-col gap-3">
        {locales.map((l) => {
          const version = versions.find((item) => item.locale === l);
          const [tone, text] = state(l, version);
          return (
            <li key={l} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="min-w-20 font-medium">{languageNames[l]}</span>
              <Status tone={tone}>{text}</Status>
              {version && l !== locale && (
                <Button variant="link" size="sm" className="ml-auto h-auto p-0" asChild>
                  <Link href={paths.edit(version.id)}>{fill(copy.check, { language: languageNames[l] })}</Link>
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {main ? (
        <>
          <SwitchField
            label={copy.all}
            hint={
              translate
                ? [
                    fill(copy.allLead, { languages: otherLanguages(locale) }),
                    versions.some((version) => version.locale !== locale) && copy.replaces,
                  ]
                    .filter(Boolean)
                    .join(" ")
                : fill(copy.onlyLead, { language: languageNames[locale] })
            }
            checked={translate}
            onChange={onTranslate}
          />
          {!connected && <Message tone="notice">{copy.missing}</Message>}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{fill(copy.correcting, { language: languageNames[locale] })}</p>
      )}
    </Panel>
  );
}

/** What is ready and what is missing, step by step. */
export function ArticleChecklist({
  steps,
  onOpen,
}: {
  steps: { title: string; missing: number }[];
  onOpen: (step: number) => void;
}) {
  return (
    <Panel title={panel.articles.checklist}>
      <ul className="flex flex-col gap-3">
        {steps.map(({ title, missing }, i) => (
          <li key={title} className="flex items-center gap-3">
            <span className="min-w-20 font-medium">{title}</span>
            <Status tone={missing ? "yellow" : "green"}>
              {missing ? fill(panel.articles.missing, { count: missing }) : panel.articles.ready}
            </Status>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="ml-auto h-auto p-0"
              aria-label={fill(panel.articles.change, { name: title.toLowerCase() })}
              onClick={() => onOpen(i)}
            >
              {fill(panel.articles.change, { name: "" }).trim()}
            </Button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const Panel = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card className="bg-background">
    <CardHeader>
      <CardTitle>{title}</CardTitle>
    </CardHeader>
    <CardContent className="flex flex-col gap-5">{children}</CardContent>
  </Card>
);
