import type { Key } from "@/messages/site";
import type { IconName } from "@/components/ui/Icon";
import { categoryByRoute } from "./registry";
import { covers, socialProof } from "./site";

const heroes: Record<number, string> = {
  2: "process/review", 6: "reunion", 7: "campus", 8: "workplace", 17: "worldwide", 18: "spain",
  19: "process/prepare", 20: "visa-consultation", 23: "documents", 25: "process/request",
  26: socialProof.team.enabled ? socialProof.team.photo : "about", 27: "consultation",
  28: "process/request", 29: "process/prepare", 30: "documents", 31: "office", 33: "worldwide",
};

/** The photograph beside every inner page title. */
export const heroPhoto = (id: number) => heroes[id] ?? covers[id] ?? "office";

const cards: Record<number, string> = { 2: "process/review", 6: "reunion", 7: "campus", 8: "workplace", 17: "worldwide", 18: "spain", 20: "visa-consultation", 23: "digital-documents", 25: "office", 27: "phone" };

/** Photograph used when another page links here. */
export const cardPhoto = (id: number) => cards[id] ?? categoryByRoute(id)?.photo ?? covers[id] ?? "office";

/** Short descriptions for pages that are not services. */
export const cardLead: Partial<Record<number, Key>> = {
  2: "servicesIntro", 4: "adminIntro", 5: "businessIntro", 17: "destinationsLead", 18: "move",
  20: "blogIntro", 23: "listIntro", 25: "faqLead", 27: "stepHelp",
};

/** Icons for offers, keyed by offer id. */
export const offerIcons: Record<string, IconName> = {
  tourist: "plane", "7": "study", "8": "business", business: "globe", "6": "heart", visitor: "people", transit: "send",
  application: "home", renewal: "clock", documents: "document", "follow-up": "check",
  paper: "folder", forms: "edit", admin: "calendar",
};
