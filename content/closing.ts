import type { Key } from "@/messages/site";
import { slugOf } from "./routes";
import { listIds } from "./lists";
import type { Post } from "@/lib/demo-types";
import { destinationByRoute, destinationForService } from "./destinations";
import { categoryByRoute } from "./registry";

type Action = { id: number; label?: Key; slug?: string };
export type Closing = {
  variant: "split" | "invitation" | "compact";
  titleKey: Key;
  descriptionKey?: Key;
  primary: Action;
  secondary?: Action;
  mediaId?: string;
  purposeId?: number;
  categoryId?: string;
  destinationId?: string;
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

export function closingFor(id: number, post?: Post, list?: number, topic?: number): Closing | null {
  if (id >= 28) return null;
  if (id === 1) return split;
  if (id === 2) return { ...split, titleKey: "start", descriptionKey: "detail1", mediaId: "documents" };
  if (id === 17) return { ...split, titleKey: "talkQuestion", descriptionKey: "detail1", mediaId: "hero" };
  if (id === 26) return { ...split, titleKey: "talkQuestion", descriptionKey: "detail1", mediaId: "phone", primary: contact, secondary: undefined };
  const place = destinationByRoute(id);
  if (place) return { variant: "invitation", titleKey: place.question, descriptionKey: "stepHelp", primary: consult, destinationId: place.id };
  const invitation = invites[id];
  if (invitation) {
    const [titleKey, descriptionKey, label] = invitation;
    return {
      variant: "invitation", titleKey, descriptionKey, primary: { id: 28, label },
      purposeId: id >= 6 && id <= 16 ? id : undefined,
      categoryId: categoryByRoute(id)?.id,
      destinationId: destinationForService(id),
    };
  }
  if (post) {
    const primary: Action = listIds.includes(post.service)
      ? { id: 24, slug: slugOf(post.service), label: "openList" }
      : { id: post.service };
    return { variant: "compact", titleKey: "listQuestion", primary };
  }
  if (id === 25) return { variant: "compact", titleKey: "nextQuestion", primary: contact };
  return {
    variant: "compact", titleKey: id === 27 ? "talkQuestion" : "fileQuestion",
    primary: consult, purposeId: list ?? topic,
    destinationId: destinationForService(list ?? topic ?? 0),
  };
}
