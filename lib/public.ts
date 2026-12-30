import {
  routeId,
  countryRoute,
  href,
  match,
  split,
  slugOf,
  topicIds,
  translate,
  locales,
  type Locale,
} from "@/content/routes";
import { leads, seoTitles } from "@/content/site";
import { config } from "./config";
import { categoryByRoute, isHidden, pageTitle as title } from "@/content/registry";
import { indexedRoutes } from "@/content/sitemap";
import { service, serviceIds } from "@/content/services";
import { countries, countryBySlug, countryPage, featuredDestinations } from "@/content/destinations";
import { listIds, checklist } from "@/content/lists";
import { text, type Key } from "@/messages/site";
import type { Post } from "./backend/types";

export function resolve(segments: string[], all: Post[]) {
  const { locale: l, path } = split(segments);
  const posts = all.filter((p) => p.locale === l && p.published);
  let id = match(path);
  const slug = path.at(-1) ?? "";
  const post = id === routeId.article ? posts.find((p) => p.slug === slug) : undefined;
  const list = id === routeId.checklist ? listIds.find((n) => slugOf(n) === slug) : undefined;
  const topic = id === routeId.blogTopic && Object.hasOwn(topicIds, slug) ? topicIds[slug] : undefined;
  // A country with its own route keeps that single address.
  const found = id === countryRoute ? countryBySlug(slug) : undefined;
  const country =
    found && countryPage(found).route === countryRoute ? { id: found, name: countries(l)[found] } : undefined;
  if (
    (id === countryRoute && !country) ||
    (id === routeId.article && !post) ||
    (id === routeId.checklist && (!list || isHidden(list))) ||
    (id === routeId.blogTopic && (!topic || isHidden(topic)))
  )
    id = 0;
  const heading =
    post?.title ??
    (country && text(l, "placeTitle").replace("{country}", country.name)) ??
    title(l, list || topic || id || 32);
  const lead = leads[id];
  const category = categoryByRoute(id);
  const seo = seoTitles[id];
  const seoDesc = `seoDesc${id}` as Key;
  const description =
    post?.description ||
    (country && `${country.name}. ${text(l, "placeLead")}`) ||
    (seo
      ? text(l, seoDesc)
      : list
        ? checklist(l, list).scope
        : category
          ? translate(l, category.description)
          : serviceIds.includes(id)
            ? service(l, id).lead
            : lead
              ? text(l, lead)
              : `${heading}. ${text(l, "lead")}`);
  return {
    l,
    id,
    slug,
    heading,
    post,
    posts,
    list,
    topic,
    country,
    description,
    seoTitle: seo ? text(l, seo) : undefined,
  };
}
export function alternatives(id: number, slug: string, all: Post[]) {
  return Object.fromEntries(
    locales
      .filter((l) => id !== routeId.article || all.some((p) => p.published && p.locale === l && p.slug === slug))
      .map((l) => [l, config.siteUrl + href(l, id, slug)]),
  );
}
export function sitemapEntries(all: Post[]) {
  const items: { url: string; alternates: { languages: Record<string, string> } }[] = [];
  function add(l: Locale, id: number, slug = "") {
    items.push({ url: config.siteUrl + href(l, id, slug), alternates: { languages: alternatives(id, slug, all) } });
  }
  const pages = indexedRoutes();
  for (const l of locales) {
    for (const id of pages) add(l, id);
    for (const place of featuredDestinations) if (place.slug) add(l, place.route, place.slug);
    for (const [topic, id] of Object.entries(topicIds)) if (!isHidden(id)) add(l, 21, topic);
    for (const id of listIds) if (!isHidden(id)) add(l, 24, slugOf(id));
  }
  for (const p of all) if (p.published && !isHidden(p.service)) add(p.locale, 22, p.slug);
  return items;
}
