import { isHidden } from "@/content/registry";
import { href, type Locale } from "@/content/routes";
import type { Post } from "./demo-types";

export type ArticlePreview = { id: string; href: string; title: string; excerpt: string; cover: string; alt: string; date?: string; dateLabel?: string };

const stamp = (p: Post) => {
  const value = p.publishedAt ?? p.updatedAt;
  const time = value ? Date.parse(value) : NaN;
  return Number.isNaN(time) ? undefined : time;
};

/** The newest published articles, each once. Undated articles keep their source order after dated ones. */
export function latestArticles(l: Locale, posts: readonly Post[], limit = 4): ArticlePreview[] {
  const format = new Intl.DateTimeFormat(l, { dateStyle: "long", timeZone: "Africa/Casablanca" });
  const seen = new Set<string>();
  return posts
    .filter(p => p.published && p.locale === l && !isHidden(p.service))
    .map((p, i) => ({ p, i, time: stamp(p) }))
    .sort((a, b) => (b.time ?? -Infinity) - (a.time ?? -Infinity) || a.i - b.i)
    .filter(({ p }) => !seen.has(p.slug) && !!seen.add(p.slug))
    .slice(0, limit)
    .map(({ p, time }) => ({
      id: p.id, href: href(l, 22, p.slug), title: p.title, excerpt: p.description, cover: p.cover, alt: p.alt,
      ...(time === undefined ? {} : { date: new Date(time).toISOString(), dateLabel: format.format(time) }),
    }));
}
