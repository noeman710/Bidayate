import type { Key } from "@/messages/site";
import { categoryRoutes, legacyServices, registry } from "./registry";
import { destinationRoutes } from "./destinations";
import { routeId } from "./routes";
export const covers: Record<number, string> = {
  [routeId.home]: "worldwide",
  [routeId.administration]: "documents",
  [routeId.business]: "business",
  [routeId.family]: "family",
  [routeId.study]: "study",
  [routeId.work]: "work",
  [routeId.entrepreneur]: "business",
  [routeId.documents]: "documents",
  [routeId.appointments]: "office",
  [routeId.followUp]: "phone",
  [routeId.businessSetup]: "business",
  [routeId.digitalSolutions]: "digital",
  [routeId.destinations]: "traveler",
  [routeId.spain]: "spain",
  [routeId.about]: "team",
  [routeId.contact]: "phone",
  [routeId.notFound]: "winding-road",
  [routeId.country]: "traveler",
  ...Object.fromEntries(registry.map((category) => [category.route, category.photo])),
};
export const related: Record<number, number[]> = {
  [routeId.visas]: [routeId.destinations, routeId.checklists],
  [routeId.administration]: [routeId.checklists],
  [routeId.business]: [routeId.entrepreneur],
  [routeId.family]: [routeId.followUp],
  [routeId.study]: [routeId.documents, routeId.appointments],
  [routeId.work]: [routeId.followUp],
  [routeId.entrepreneur]: [routeId.documents, routeId.businessSetup],
  [routeId.residence]: [routeId.family, routeId.work],
  [routeId.documents]: [routeId.checklists, routeId.appointments, routeId.followUp],
  [routeId.appointments]: [routeId.documents, routeId.followUp],
  [routeId.followUp]: [routeId.documents],
  [routeId.businessSetup]: [routeId.digitalization, routeId.documents],
  [routeId.digitalization]: [routeId.administration, routeId.appointments],
  [routeId.digitalSolutions]: [routeId.digitalization],
  [routeId.spain]: [routeId.appointments, routeId.documents, routeId.followUp],
  [routeId.country]: [routeId.appointments, routeId.documents, routeId.followUp],
  [routeId.resources]: [routeId.blog, routeId.checklists, routeId.faq, routeId.services],
  [routeId.about]: [routeId.services, routeId.contact],
};
export const leads: Partial<Record<number, Key>> = {
  [routeId.home]: "seoDesc1",
  [routeId.services]: "servicesLead",
  [routeId.destinations]: "seoDesc17",
  [routeId.spain]: "seoDesc18",
  [routeId.resources]: "seoDesc19",
  [routeId.blog]: "seoDesc20",
  [routeId.checklists]: "seoDesc23",
  [routeId.about]: "aboutLead",
  [routeId.contact]: "contactLead",
  [routeId.consultation]: "seoDesc28",
  [routeId.confirmation]: "detail3",
  [routeId.privacy]: "privacy",
  [routeId.terms]: "terms",
  [routeId.notFound]: "lostLead",
  [routeId.sitemap]: "seoDesc33",
};
export const seoTitles: Partial<Record<number, Key>> = {
  [routeId.home]: "seo1",
  [routeId.services]: "seo2",
  [routeId.visas]: "seo3",
  [routeId.administration]: "seo4",
  [routeId.family]: "seo6",
  [routeId.study]: "seo7",
  [routeId.work]: "seo8",
  [routeId.entrepreneur]: "seo9",
  [routeId.residence]: "seo10",
  [routeId.documents]: "seo11",
  [routeId.appointments]: "seo12",
  [routeId.followUp]: "seo13",
  [routeId.digitalization]: "seo15",
  [routeId.destinations]: "seo17",
  [routeId.spain]: "seo18",
  [routeId.resources]: "seo19",
  [routeId.blog]: "seo20",
  [routeId.checklists]: "seo23",
  [routeId.faq]: "seo25",
  [routeId.about]: "seo26",
  [routeId.contact]: "seo27",
  [routeId.consultation]: "seo28",
  [routeId.privacy]: "seo30",
  [routeId.terms]: "seo31",
  [routeId.sitemap]: "seo33",
};
/** The name shown in titles, the footer and the logo label. */
export const brand = "Bidayate";
/** Dates are shown in the office time zone. */
export const officeTimeZone = "Africa/Casablanca";
/** Articles per blog page. */
export const pageSize = 4;
export const footerGroups: { heading: Key | number; links: number[] }[] = [
  { heading: "officeGroup", links: [routeId.about, routeId.contact, routeId.destinations, ...destinationRoutes] },
  {
    heading: routeId.services,
    links: [
      routeId.services,
      ...categoryRoutes,
      ...legacyServices.filter((item) => item.published).map((item) => item.route),
    ],
  },
  {
    heading: routeId.resources,
    links: [routeId.resources, routeId.blog, routeId.checklists, routeId.faq, routeId.sitemap],
  },
];

/** Unverified social proof. Enable a section only once the client has confirmed it. */
export const socialProof = {
  team: { enabled: false, link: "team" as Key, photo: "team" },
};
/** Reading speed used for article times. */
export const wordsPerMinute = 180;
/** Pages offered next to the office on the Contact page. */
export const contactWays = [routeId.consultation, routeId.faq, routeId.checklists, routeId.destinations] as const;
export const legalLinks = [routeId.privacy, routeId.terms];
/** Pages with the short footer. */
export const compactPages: readonly number[] = [routeId.consultation, routeId.confirmation, routeId.notFound];
/** The arched photographs in the footer. */
export const footerPhotos = ["france", "spain", "united-kingdom"] as const;
