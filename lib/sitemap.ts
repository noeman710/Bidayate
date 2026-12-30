import { countries, featuredDestinations } from "@/content/destinations";
import { pageTitle } from "@/content/registry";
import { href, type Locale } from "@/content/routes";
import {
  sitemapArticleLimit,
  sitemapConfig,
  sitemapGroups,
  type SitemapGroupConfig,
  type SitemapLabel,
} from "@/content/sitemap";
import { text } from "@/messages/site";
import { latestArticles } from "./articles";
import type { Post } from "./backend/types";

export type SitemapItem = { id: string; href: string; label: string };
export type SitemapSection = Pick<SitemapGroupConfig, "id" | "column"> & { heading: string; items: SitemapItem[] };

const labelOf = (l: Locale, label: SitemapLabel) => (typeof label === "number" ? pageTitle(l, label) : text(l, label));

/** The localized HTML directory. Each address appears once and empty groups are left out. */
export function sitemapDirectory(l: Locale, posts: readonly Post[]): SitemapSection[] {
  const seen = new Set<string>();
  const articles = latestArticles(l, posts, sitemapArticleLimit).map((article) => ({
    id: `articles-${article.id}`,
    href: article.href,
    label: article.title,
  }));
  const places = featuredDestinations
    .filter((place) => place.slug)
    .map((place) => ({
      id: `destinations-${place.id}`,
      href: href(l, place.route, place.slug),
      label: countries(l)[place.id],
    }));
  return sitemapGroups.flatMap(({ id, label, column }) => {
    const source =
      id === "articles"
        ? articles
        : sitemapConfig
            .filter((item) => item.group === id && item.visible)
            .map((item) => ({ id: item.id, href: href(l, item.route), label: labelOf(l, item.label) }))
            .concat(id === "destinations" ? places : []);
    const items = source.filter((item) => !seen.has(item.href) && !!seen.add(item.href));
    return items.length ? [{ id, column, heading: labelOf(l, label), items }] : [];
  });
}
