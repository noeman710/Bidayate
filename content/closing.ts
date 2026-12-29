import type { Key } from "@/messages/site";
import { sitemapRoute, slugOf } from "./routes";
import { listIds } from "./lists";
import type { Post } from "@/lib/demo-types";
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

const consult = { id: 28 };
const contact: Action = { id: 27, label: "contactOffice" };
const split: Closing = {
  variant: "split", titleKey: "documentsQuestion", descriptionKey: "documentsAnswer",
  primary: consult, secondary: contact, mediaId: "team",
};
const invites: Partial<Record<number, [Key, Key, Key?]>> = {
  3: ["visaQuestion", "visaHelp"],
  4: ["documentsQuestion", "adminIntro"],
  5: ["businessQuestion", "localHelp"],
  6: ["familyQuestion", "familyHelp", "discussFamily"],
  7: ["studyQuestion", "studyHelp", "discussStudy"],
  8: ["workQuestion", "stepHelp"],
  9: ["projectQuestion", "stepHelp"],
  10: ["permitQuestion", "stepHelp"],
  11: ["documentsQuestion", "documentsAnswer"],
  12: ["appointmentQuestion", "stepHelp"],
  13: ["followQuestion", "stepHelp"],
  14: ["businessQuestion", "localHelp", "discussBusiness"],
  15: ["digitalQuestion", "digitalHelp"],
  16: ["toolsQuestion", "localHelp"],
};

/** Every page closes with the Home design. Copy and prefilled answers stay specific to the page. */
const closing = (model: Omit<Closing, "variant" | "mediaId">): Closing =>
  ({ secondary: contact, ...model, variant: "split", mediaId: split.mediaId });

export function closingFor(id: number, post?: Post, list?: number, topic?: number): Closing | null {
  if (id === sitemapRoute) return closing({ titleKey: "sitemapQuestion", descriptionKey: "sitemapHelp", primary: { id: 28, label: "processStart" } });
  if (id === 30 || id === 31) return closing({ titleKey: "talkQuestion", descriptionKey: "detail1", primary: { id: 28, label: "resume" }, resume: true });
  // The form, its receipt and missing pages carry their own next step.
  if (id >= 28) return null;
  if (id === 1) return split;
  if (id === 2) return closing({ titleKey: "start", descriptionKey: "detail1", primary: consult });
  if (id === 17) return closing({ titleKey: "talkQuestion", descriptionKey: "detail1", primary: consult });
  if (id === 26) return closing({ titleKey: "talkQuestion", descriptionKey: "detail1", primary: contact, secondary: consult });
  const place = destinationByRoute(id);
  if (place) return closing({ titleKey: place.question, descriptionKey: "stepHelp", primary: consult, destinationId: place.id });
  const invitation = invites[id];
  if (invitation) {
    const [titleKey, descriptionKey, label] = invitation;
    return closing({
      titleKey, descriptionKey, primary: { id: 28, label },
      purposeId: id >= 6 && id <= 16 ? id : undefined,
      categoryId: categoryByRoute(id)?.id,
      destinationId: destinationForService(id),
    });
  }
  if (post) {
    const primary: Action = listIds.includes(post.service)
      ? { id: 24, slug: slugOf(post.service), label: "openList" }
      : { id: post.service };
    return closing({ titleKey: "listQuestion", descriptionKey: "listCloseHelp", primary });
  }
  if (id === 25) return closing({ titleKey: "nextQuestion", descriptionKey: "faqCloseHelp", primary: contact, secondary: { id: 28 } });
  return closing({
    titleKey: id === 27 ? "talkQuestion" : "fileQuestion",
    descriptionKey: id === 27 ? "detail1" : "documentsAnswer",
    secondary: id === 27 ? { id: 25 } : contact,
    primary: consult, purposeId: list ?? topic,
    destinationId: destinationForService(list ?? topic ?? 0),
  });
}
