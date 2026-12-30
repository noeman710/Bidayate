import type { Key } from "@/messages/site";
import { routeId, sitemapRoute, slugOf } from "./routes";
import { listIds } from "./lists";
import { serviceIds } from "./services";
import type { Post } from "@/lib/backend/types";
import { destinationByRoute, destinationForService } from "./destinations";
import { categoryByRoute } from "./registry";

type Action = { id: number; label?: Key; slug?: string };
export type Closing = {
  variant: "split";
  titleKey: Key;
  descriptionKey: Key;
  primary: Action;
  secondary?: Action;
  mediaId: string;
  purposeId?: number;
  categoryId?: string;
  destinationId?: string;
  /** Returns to the consultation in progress and keeps its draft. */
  resume?: boolean;
};

const consult = { id: routeId.consultation };
const contact: Action = { id: routeId.contact, label: "contactOffice" };
const split: Closing = {
  variant: "split",
  titleKey: "documentsQuestion",
  descriptionKey: "documentsAnswer",
  primary: consult,
  secondary: contact,
  mediaId: "team",
};
const invites: Partial<Record<number, [Key, Key, Key?]>> = {
  [routeId.visas]: ["visaQuestion", "visaHelp"],
  [routeId.administration]: ["documentsQuestion", "adminIntro"],
  [routeId.business]: ["businessQuestion", "localHelp"],
  [routeId.family]: ["familyQuestion", "familyHelp", "discussFamily"],
  [routeId.study]: ["studyQuestion", "studyHelp", "discussStudy"],
  [routeId.work]: ["workQuestion", "stepHelp"],
  [routeId.entrepreneur]: ["projectQuestion", "stepHelp"],
  [routeId.residence]: ["permitQuestion", "stepHelp"],
  [routeId.documents]: ["documentsQuestion", "documentsAnswer"],
  [routeId.appointments]: ["appointmentQuestion", "stepHelp"],
  [routeId.followUp]: ["followQuestion", "stepHelp"],
  [routeId.businessSetup]: ["businessQuestion", "localHelp", "discussBusiness"],
  [routeId.digitalization]: ["digitalQuestion", "digitalHelp"],
  [routeId.digitalSolutions]: ["toolsQuestion", "localHelp"],
};

/** Every page closes with the Home design. Copy and prefilled answers stay specific to the page. */
const closing = (model: Omit<Closing, "variant" | "mediaId">): Closing => ({
  secondary: contact,
  ...model,
  variant: "split",
  mediaId: split.mediaId,
});

export function closingFor(id: number, post?: Post, list?: number, topic?: number, country?: string): Closing | null {
  if (id === sitemapRoute)
    return closing({ titleKey: "sitemapQuestion", descriptionKey: "sitemapHelp", primary: consult });
  if (id === routeId.privacy || id === routeId.terms)
    return closing({
      titleKey: "talkQuestion",
      descriptionKey: "detail1",
      primary: { id: routeId.consultation, label: "resume" },
      resume: true,
    });
  if (country)
    return closing({ titleKey: "placeQuestion", descriptionKey: "stepHelp", primary: consult, destinationId: country });
  // The form, its receipt and missing pages carry their own next step.
  if (([routeId.consultation, routeId.confirmation, routeId.notFound] as number[]).includes(id)) return null;
  if (id === routeId.home) return split;
  if (id === routeId.services) return closing({ titleKey: "start", descriptionKey: "detail1", primary: consult });
  if (id === routeId.destinations)
    return closing({ titleKey: "talkQuestion", descriptionKey: "detail1", primary: consult });
  if (id === routeId.about)
    return closing({ titleKey: "talkQuestion", descriptionKey: "detail1", primary: contact, secondary: consult });
  const place = destinationByRoute(id);
  if (place)
    return closing({ titleKey: place.question, descriptionKey: "stepHelp", primary: consult, destinationId: place.id });
  const invitation = invites[id];
  if (invitation) {
    const [titleKey, descriptionKey, label] = invitation;
    return closing({
      titleKey,
      descriptionKey,
      primary: { id: routeId.consultation, label },
      purposeId: serviceIds.includes(id) ? id : undefined,
      categoryId: categoryByRoute(id)?.id,
      destinationId: destinationForService(id),
    });
  }
  if (post) {
    const primary: Action = listIds.includes(post.service)
      ? { id: routeId.checklist, slug: slugOf(post.service), label: "openList" }
      : { id: post.service };
    return closing({ titleKey: "listQuestion", descriptionKey: "listCloseHelp", primary });
  }
  if (id === routeId.faq)
    return closing({
      titleKey: "nextQuestion",
      descriptionKey: "faqCloseHelp",
      primary: contact,
      secondary: { id: routeId.consultation },
    });
  return closing({
    titleKey: id === routeId.contact ? "talkQuestion" : "fileQuestion",
    descriptionKey: id === routeId.contact ? "detail1" : "documentsAnswer",
    secondary: id === routeId.contact ? { id: routeId.faq } : contact,
    primary: consult,
    purposeId: list ?? topic,
    destinationId: destinationForService(list ?? topic ?? 0),
  });
}
