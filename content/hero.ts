import type { Key } from "@/messages/site";
import { categoryById } from "./registry";
import type { Text } from "./routes";

/** Copy is either a translation key or a localized tuple. */
export type HeroCopy = Key | Text;
type HeroPhoto = { src: string; focus?: string };

export const heroBackground = {
  src: "/photos/cities/waterfront-sunset.jpg",
  width: 3072,
  height: 1959,
  mobile: { src: "/photos/cities/waterfront-sunset-mobile.jpg", width: 1200, height: 1959 },
  alt: "heroPanoramaAlt" as Key,
  focus: { desktop: "50% 45%", mobile: "50% 50%" },
  /** Opacity of the uniform navy tint. A soft shade behind the copy adds to it. */
  tint: 0.25,
  credit: {
    author: "Unknown",
    source: "Client-supplied photograph, upscaled from 1024 × 653",
    license: "To be confirmed",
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
    photo: { src: "traveler", focus: "38% 30%" },
    route: categoryById("visa")!.route,
  },
  {
    id: "beyond",
    variant: "message",
    title: "heroMoreTitle",
    body: "heroMoreText",
    // Contextual paperwork only, so no stock model reads as a client or employee.
    photo: { src: "documents", focus: "40% 40%" },
  },
];
