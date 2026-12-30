import { text, type Key } from "@/messages/site";
import { categoryById, isHidden, type CategoryId, type Intent } from "./registry";
import { photoFocus, photoSrc } from "./photos";
import { href, type Locale } from "./routes";

export type DialEntry = {
  id: string;
  translationKey: Key;
  descriptionKey: Key;
  image: { src: string; focus: string };
  imageAlt: Key;
  /** Existing route id, localized with `dialHref`. */
  href: number;
  serviceCategory: CategoryId | "unsure";
  /** Prefilled answers when the entry opens the consultation form. */
  intent?: Intent;
};

const page = (id: CategoryId) => categoryById(id)!.route;
const photo = (name: string) => ({ src: photoSrc(name), focus: photoFocus(name) });

const entries: DialEntry[] = [
  {
    id: "study",
    translationKey: "dialStudy",
    descriptionKey: "dialStudyText",
    image: photo("campus"),
    imageAlt: "dialStudyAlt",
    href: 7,
    serviceCategory: "visa",
  },
  {
    id: "work",
    translationKey: "dialWork",
    descriptionKey: "dialWorkText",
    image: photo("workplace"),
    imageAlt: "dialWorkAlt",
    href: 8,
    serviceCategory: "visa",
  },
  {
    id: "family",
    translationKey: "dialFamily",
    descriptionKey: "dialFamilyText",
    image: photo("reunion"),
    imageAlt: "dialFamilyAlt",
    href: 6,
    serviceCategory: "visa",
  },
  // Tourist and visitor visas are offered on the visa page.
  {
    id: "travel",
    translationKey: "dialTravel",
    descriptionKey: "dialTravelText",
    image: photo("traveler"),
    imageAlt: "dialTravelAlt",
    href: page("visa"),
    serviceCategory: "visa",
  },
  {
    id: "residency",
    translationKey: "dialResidency",
    descriptionKey: "dialResidencyText",
    image: photo("newhome"),
    imageAlt: "dialResidencyAlt",
    href: page("residency"),
    serviceCategory: "residency",
  },
  {
    id: "digital",
    translationKey: "dialDigital",
    descriptionKey: "dialDigitalText",
    image: photo("digital"),
    imageAlt: "dialDigitalAlt",
    href: page("digital"),
    serviceCategory: "digital",
  },
  {
    id: "unsure",
    translationKey: "dialUnsure",
    descriptionKey: "dialUnsureText",
    image: photo("consultation"),
    imageAlt: "dialUnsureAlt",
    href: 28,
    serviceCategory: "unsure",
    intent: { category: "unsure", purpose: "unsure" },
  },
];

export const dialEntries = entries.filter((entry) => !isHidden(entry.href));
export const dialHref = (l: Locale, entry: DialEntry) => href(l, entry.href);

/** Homepage service index. The undecided entry is offered separately. */
export function serviceIndex(l: Locale) {
  const digits = new Intl.NumberFormat(l, { minimumIntegerDigits: 2, numberingSystem: "latn" });
  return dialEntries
    .filter((entry) => entry.serviceCategory !== "unsure")
    .map((entry, index) => ({
      id: entry.id,
      number: digits.format(index + 1),
      href: dialHref(l, entry),
      intent: entry.intent,
      title: text(l, entry.translationKey),
      description: text(l, entry.descriptionKey),
      image: entry.image,
    }));
}
