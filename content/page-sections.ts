import type { Key } from "@/messages/site";
import { registry, type Intent } from "./registry";
import { groups, routeId, slugOf } from "./routes";

/**
 * What each main page is made of, from top to bottom.
 *
 * To add, move or remove a section, edit the list of its page below.
 * To create a new kind of section, add its options to `SectionSpec` and its
 * component to components/sections/registry.tsx. TypeScript points out what is missing.
 */
export type LinkSpec = { route: number; slug?: string; label?: Key };
export type SectionSpec =
  /** The full-screen opening of Home. */
  | { type: "homeHero" }
  /** Title, text and photograph of an inner page. `consult` opens the form, `button` any other page. */
  | { type: "hero"; heading: Key; lead: Key; consult?: Intent; button?: LinkSpec; link: number }
  /** `own`: shown on the Services page itself, so it does not link there. */
  | { type: "services"; own?: boolean }
  /** `index`: the globe with every country, instead of the short list. */
  | { type: "destinations"; index?: boolean }
  | { type: "countryTiles"; heading: Key }
  | { type: "pageTiles"; heading: Key; routes: readonly number[] }
  | { type: "process" }
  /** Agency and company setup. The page turns navy around it. */
  | { type: "business" }
  | { type: "about"; own?: { heading: Key; lead: Key; to: number; label: Key } }
  | { type: "serviceDial" }
  | { type: "guides" }
  /** The newest articles. Hidden while there are none. */
  | { type: "blog" }
  | { type: "contact" }
  | { type: "invite"; heading: Key; lead: Key; consult?: Key; button?: LinkSpec; chips: readonly LinkSpec[] }
  /** Questions by key from messages/site.ts, or the `first` few. */
  | { type: "faq"; keys?: readonly string[]; first?: number };

export const pageSections: Partial<Record<number, readonly SectionSpec[]>> = {
  [routeId.home]: [
    { type: "homeHero" },
    { type: "services" },
    { type: "destinations" },
    { type: "process" },
    { type: "business" },
    { type: "about" },
    { type: "guides" },
    { type: "blog" },
    { type: "faq", first: 5 },
  ],
  [routeId.services]: [
    {
      type: "hero",
      heading: "servicesTitle",
      lead: "servicesLead",
      consult: { purpose: "unsure" },
      link: routeId.contact,
    },
    { type: "services", own: true },
    { type: "business" },
    { type: "process" },
    { type: "faq", keys: ["services", "prepare", "unsure", "helper"] },
  ],
  [routeId.destinations]: [
    { type: "hero", heading: "exploreDestinations", lead: "destinationsLead", consult: {}, link: routeId.visas },
    { type: "destinations", index: true },
    { type: "countryTiles", heading: "destinationsTitle" },
    { type: "process" },
    {
      type: "invite",
      heading: "otherCountry",
      lead: "otherCountryLead",
      consult: "elsewhere",
      chips: registry.filter((category) => category.travels).map((category) => ({ route: category.route })),
    },
    { type: "faq", keys: ["services", "prepare", "approval", "language"] },
  ],
  [routeId.resources]: [
    {
      type: "hero",
      heading: "resourcesTitle",
      lead: "guideLead",
      button: { route: routeId.blog, label: "menuResourcesAction" },
      link: routeId.checklists,
    },
    { type: "pageTiles", heading: "guides", routes: groups[routeId.resources] },
    { type: "blog" },
    {
      type: "invite",
      heading: "prepare",
      lead: "a1",
      button: { route: routeId.checklist, slug: slugOf(routeId.family), label: "familyList" },
      chips: [
        { route: routeId.blogTopic, slug: "family" },
        { route: routeId.services, label: "explore" },
      ],
    },
    { type: "faq", keys: ["services", "prepare", "next", "unsure"] },
  ],
  [routeId.about]: [
    { type: "hero", heading: "aboutTitle", lead: "aboutLead", consult: {}, link: routeId.contact },
    { type: "about", own: { heading: "aboutWho", lead: "aboutWhoText", to: routeId.services, label: "explore" } },
    { type: "serviceDial" },
    { type: "process" },
    { type: "faq", keys: ["services", "approval", "next", "language"] },
  ],
  [routeId.contact]: [
    { type: "hero", heading: "contactTitle", lead: "contactLead", consult: {}, link: routeId.faq },
    { type: "contact" },
    { type: "process" },
    { type: "faq", keys: ["next", "appointment", "helper", "language"] },
  ],
};
