import { randomUUID } from "node:crypto";
import { locales } from "@/content/routes";
import { translateLines } from "@/lib/translate";
import type { Backend, Post } from "./types";

const written = ["title", "body", "description", "seoTitle", "sources", "alt"] as const;

/**
 * `posts.translate` for any backend: writes the other languages of an article from the version with this id.
 * Every language is translated before the first one is saved, so a failure changes nothing.
 */
export async function translateArticle(posts: Pick<Backend["posts"], "get" | "all" | "save">, id: string) {
  const source = await posts.get(id);
  if (!source) throw new Error(`Article ${id} does not exist`);
  const versions = (await posts.all()).filter((post) => post.slug === source.slug);
  const translated = await Promise.all(
    locales
      .filter((locale) => locale !== source.locale)
      .map(async (locale) => {
        const texts = await translateLines(
          written.map((field) => source[field]),
          source.locale,
          locale,
          `${source.title}\n${source.description}`,
        );
        const before = versions.find((post) => post.locale === locale);
        const post: Post = {
          ...source,
          ...(Object.fromEntries(written.map((field, i) => [field, texts[i]])) as Pick<Post, (typeof written)[number]>),
          id: before?.id ?? randomUUID(),
          locale,
          published: true,
          publishedAt: before?.publishedAt,
          translatedFrom: source.locale,
        };
        return { post, create: !before };
      }),
  );
  for (const { post, create } of translated) {
    const status = await posts.save(post, create);
    if (status !== "saved") throw new Error(`The ${post.locale} version of ${id} was not saved: ${status}`);
  }
}
