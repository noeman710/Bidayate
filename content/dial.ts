import type { Key } from "@/messages/site";
import { categoryById, isHidden, type CategoryId, type Intent } from "./registry";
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
const photo = (name: string, focus: string) => ({ src: `/photos/${name}.jpg`, focus });

const entries: DialEntry[] = [
  { id: "study", translationKey: "dialStudy", descriptionKey: "dialStudyText", image: photo("campus", "48% 30%"), imageAlt: "dialStudyAlt", href: 7, serviceCategory: "visa" },
  { id: "work", translationKey: "dialWork", descriptionKey: "dialWorkText", image: photo("workplace", "45% 35%"), imageAlt: "dialWorkAlt", href: 8, serviceCategory: "visa" },
  { id: "family", translationKey: "dialFamily", descriptionKey: "dialFamilyText", image: photo("reunion", "52% 25%"), imageAlt: "dialFamilyAlt", href: 6, serviceCategory: "visa" },
  // Tourist and visitor visas are offered on the visa page.
  { id: "travel", translationKey: "dialTravel", descriptionKey: "dialTravelText", image: photo("traveler", "40% 25%"), imageAlt: "dialTravelAlt", href: page("visa"), serviceCategory: "visa" },
  { id: "residency", translationKey: "dialResidency", descriptionKey: "dialResidencyText", image: photo("newhome", "55% 40%"), imageAlt: "dialResidencyAlt", href: page("residency"), serviceCategory: "residency" },
  { id: "digital", translationKey: "dialDigital", descriptionKey: "dialDigitalText", image: photo("digital", "58% 35%"), imageAlt: "dialDigitalAlt", href: page("digital"), serviceCategory: "digital" },
  { id: "unsure", translationKey: "dialUnsure", descriptionKey: "dialUnsureText", image: photo("hero", "62% 25%"), imageAlt: "dialUnsureAlt", href: 28, serviceCategory: "unsure", intent: { category: "unsure", purpose: "unsure" } },
];

export const dialEntries = entries.filter(entry => !isHidden(entry.href));
export const dialHref = (l: Locale, entry: DialEntry) => href(l, entry.href);
