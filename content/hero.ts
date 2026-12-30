import type { Key } from "@/messages/site";
import { categoryById } from "./registry";
import type { Text } from "./routes";

/** Copy is either a translation key or a localized tuple. */
export type HeroCopy = Key | Text;
type HeroPhoto = { src: string; focus?: string };

export const heroBackground = {
  src: "/images/bidayate/hero/waterfront.webp",
  width: 1672,
  height: 941,
  alt: "heroPanoramaAlt" as Key,
  focus: { desktop: "50% 45%", mobile: "73% 50%" },
  tint: 0.08,
  credit: {
    author: "Bidayate",
    source: "AI-generated Lisbon-inspired waterfront",
    license: "Client review required before publication",
  },
};

export type HeroCard =
  /** Photograph beside a heading and description. The whole card may link to a route. */
  | { id: string; variant: "feature"; title: HeroCopy; body: HeroCopy; photo: HeroPhoto; route?: number }
  /** Message above a small attribution row. Static unless a route is given. */
  | { id: string; variant: "message"; title: HeroCopy; body: HeroCopy; photo?: HeroPhoto; detail?: HeroCopy; route?: number }
  /** Reserved for a verified, client-approved testimonial. */
  | { id: string; variant: "testimonial"; quote: HeroCopy; author: HeroCopy; detail?: HeroCopy; photo?: HeroPhoto; verified: true };

export const heroCards: readonly [HeroCard, HeroCard] = [
  {
    id: "visa",
    variant: "feature",
    title: "heroVisaTitle",
    body: "heroVisaText",
    photo: { src: "traveler", focus: "50% 42%" },
    route: categoryById("visa")!.route,
  },
  {
    id: "beyond",
    variant: "message",
    title: "heroMoreTitle",
    body: "heroMoreText",
    // Contextual paperwork only, so no stock model reads as a client or employee.
    photo: { src: "documents", focus: "50% 50%" },
  },
];
