import { text, type Key } from "@/messages/site";
import { photoFocus, photoSrc } from "./photos";
import type { Locale } from "./routes";

export type ProcessEntry = {
  id: string;
  number: number;
  titleKey: Key;
  descriptionKey: Key;
  image: string;
  /** Focal point kept in view when the frame crops the photograph. */
  focus: string;
  imageAlt: Key;
};

export const processEntries: ProcessEntry[] = [
  {
    id: "request",
    number: 1,
    titleKey: "processRequest",
    descriptionKey: "processRequestText",
    image: photoSrc("process/request"),
    focus: photoFocus("process/request"),
    imageAlt: "processRequestAlt",
  },
  {
    id: "review",
    number: 2,
    titleKey: "processReview",
    descriptionKey: "processReviewText",
    image: photoSrc("process/review"),
    focus: photoFocus("process/review"),
    imageAlt: "processReviewAlt",
  },
  {
    id: "prepare",
    number: 3,
    titleKey: "processPrepare",
    descriptionKey: "processPrepareText",
    image: photoSrc("process/prepare"),
    focus: photoFocus("process/prepare"),
    imageAlt: "processPrepareAlt",
  },
];

export function processFor(l: Locale) {
  const digits = new Intl.NumberFormat(l, { minimumIntegerDigits: 2, numberingSystem: "latn" });
  return processEntries.map((e) => ({
    id: e.id,
    number: digits.format(e.number),
    title: text(l, e.titleKey),
    description: text(l, e.descriptionKey),
    image: e.image,
    focus: e.focus,
    alt: text(l, e.imageAlt),
    goTo: `${text(l, "processGoTo")} ${e.number}: ${text(l, e.titleKey)}`,
  }));
}
export type ProcessItem = ReturnType<typeof processFor>[number];
