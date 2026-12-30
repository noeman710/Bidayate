import type { Key } from "@/messages/site";
import { destinationRoutes } from "./destinations";
import { menus } from "./navigation";
import { isHidden, legacyServices, publishedOffers, registry } from "./registry";
import { routeId, navigation, routes, sitemapRoute } from "./routes";
import { legalLinks } from "./site";

/** A message key, or a route id whose localized page title is used. */
export type SitemapLabel = Key | number;
export type SitemapGroupId = "main" | "destinations" | "services" | "resources" | "articles" | "legal";

export type SitemapGroupConfig = {
  id: SitemapGroupId;
  label: SitemapLabel;
  /** Desktop column, counted from the reading start. */
  column: 0 | 1 | 2;
};

export type SitemapEntry = {
  id: string;
  label: SitemapLabel;
  /** Route id in content/routes.ts. */
  route: number;
  group: SitemapGroupId;
  /** Whether the HTML directory lists the page. */
  visible: boolean;
};

/** Groups in reading and keyboard order, balanced across three columns. `articles` comes from published posts. */
export const sitemapGroups: readonly SitemapGroupConfig[] = [
  { id: "main", label: "sitemapMain", column: 0 },
  { id: "destinations", label: routeId.destinations, column: 0 },
  { id: "resources", label: routeId.resources, column: 0 },
  { id: "services", label: routeId.services, column: 1 },
  { id: "articles", label: "sitemapArticles", column: 2 },
  { id: "legal", label: "sitemapLegal", column: 2 },
];

/** Newest articles shown in the directory. The blog lists the rest. */
export const sitemapArticleLimit = 5;

const entry = (group: SitemapGroupId, route: number, label: SitemapLabel = route, visible = true): SitemapEntry => ({
  id: `${group}-${route}`,
  label,
  route,
  group,
  visible: visible && !isHidden(route),
});

const overview = (group: SitemapGroupId, route: number) => entry(group, route, menus[route].overview);

// Contextual offers stay reachable from their destination page, as in the menus.
const services = registry.flatMap((category) => {
  const listed = new Set([category.route, ...category.links]);
  const extra = publishedOffers(category).flatMap((offer) =>
    offer.route && !listed.has(offer.route) ? [entry("services", offer.route, offer.route, !offer.contextual)] : [],
  );
  return [...[...listed].map((id) => entry("services", id)), ...extra];
});

/** Every static public page. The HTML directory and /sitemap.xml both read this list. */
export const sitemapConfig: readonly SitemapEntry[] = [
  ...navigation.filter((id) => !menus[id]).map((id) => entry("main", id)),
  entry("main", 28, "processStart"),
  overview("destinations", 17),
  ...destinationRoutes.map((id) => entry("destinations", id)),
  overview("services", 2),
  ...services,
  ...legacyServices
    .filter((item) => !services.some((known) => known.route === item.route))
    .map((item) => entry("services", item.route)),
  overview("resources", 19),
  ...menus[19].items.map((item) => entry("resources", item.route)),
  // The directory does not list itself.
  entry("resources", sitemapRoute, sitemapRoute, false),
  ...legalLinks.map((id) => entry("legal", id)),
];

/** Static routes for /sitemap.xml: every configured page except withdrawn services. */
export const indexedRoutes = () =>
  [...new Set(sitemapConfig.map((item) => item.route))]
    .filter((id) => routes[id] && !isHidden(id))
    .sort((a, b) => a - b);
