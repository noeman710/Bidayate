import { purposeOf, routeId } from "./routes";
import { photoSrc } from "./photos";
import type { Key } from "@/messages/site";
import type { IconName } from "@/components/ui/Icon";
import { categoryByRoute } from "./registry";
import { covers, socialProof } from "./site";

const heroes: Record<number, string> = {
  [routeId.services]: "process/review",
  [routeId.family]: "reunion",
  [routeId.study]: "campus",
  [routeId.work]: "workplace",
  [routeId.destinations]: "worldwide",
  [routeId.spain]: "spain",
  [routeId.resources]: "process/prepare",
  [routeId.blog]: "visa-consultation",
  [routeId.checklists]: "documents",
  [routeId.faq]: "process/request",
  [routeId.about]: socialProof.team.enabled ? socialProof.team.photo : "about",
  [routeId.contact]: "consultation",
  [routeId.consultation]: "process/request",
  [routeId.confirmation]: "process/prepare",
  [routeId.privacy]: "documents",
  [routeId.terms]: "office",
  [routeId.sitemap]: "worldwide",
};

/** The photograph beside every inner page title. */
export const heroPhoto = (id: number) => heroes[id] ?? covers[id] ?? "office";

const cards: Record<number, string> = {
  [routeId.services]: "process/review",
  [routeId.family]: "reunion",
  [routeId.study]: "campus",
  [routeId.work]: "workplace",
  [routeId.destinations]: "worldwide",
  [routeId.spain]: "spain",
  [routeId.blog]: "visa-consultation",
  [routeId.checklists]: "digital-documents",
  [routeId.faq]: "office",
  [routeId.contact]: "phone",
};

/** Photograph used when another page links here. */
export const cardPhoto = (id: number) => cards[id] ?? categoryByRoute(id)?.photo ?? covers[id] ?? "office";

const helpPhotos = ["visa-consultation", "consultation"];

/** Photograph in the help section: never the one in the page's own hero. */
export const helpPhoto = (id: number) =>
  helpPhotos.find((key) => photoSrc(key) !== photoSrc(heroPhoto(id))) ?? cardPhoto(id);

/** Short descriptions for pages that are not services. */
export const cardLead: Partial<Record<number, Key>> = {
  [routeId.consultation]: "contactFormLead",
  [routeId.services]: "servicesIntro",
  [routeId.administration]: "adminIntro",
  [routeId.business]: "businessIntro",
  [routeId.destinations]: "destinationsLead",
  [routeId.spain]: "move",
  [routeId.blog]: "blogIntro",
  [routeId.checklists]: "listIntro",
  [routeId.faq]: "faqLead",
  [routeId.contact]: "stepHelp",
};

/** Icons for offers, keyed by offer id. */
export const offerIcons: Record<string, IconName> = {
  tourist: "plane",
  [purposeOf("study")]: "study",
  [purposeOf("work")]: "business",
  business: "globe",
  [purposeOf("family")]: "heart",
  visitor: "people",
  transit: "send",
  application: "home",
  renewal: "clock",
  documents: "document",
  "follow-up": "check",
  paper: "folder",
  forms: "edit",
  admin: "calendar",
};

/** Articles in the sideways row. */
export const articlePanels = 4;

/** Panels in the guides section. */
export const guidePanels = 5;

/** Icons for the preparation tiles, in order. */
export const prepIcons: readonly IconName[] = ["edit", "folder", "question", "calendar"];

/** The office photograph and the icon of each card beside it. */
export const contactPhoto = "meeting";
export const contactIcons: Record<number, IconName> = {
  [routeId.consultation]: "send",
  [routeId.faq]: "question",
  [routeId.checklists]: "document",
  [routeId.destinations]: "globe",
};
