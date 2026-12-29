import type { Key } from "@/messages/site";

export type CityId = "barcelona" | "paris" | "dubai";

export type City = {
  id: CityId;
  label: Key;
  alt: Key;
  src: string;
  thumb: string;
  width: number;
  height: number;
  /** object-position for each crop. */
  focus: { desktop: string; mobile: string };
  /** Opacity of the single uniform navy tint. */
  tint: number;
  credit: { author: string; source: string; license: "Pexels License" };
};

const asset = (id: CityId) => ({
  id,
  label: id,
  src: `/photos/cities/${id}.jpg`,
  thumb: `/photos/cities/${id}-thumb.jpg`,
});

/** Earlier city photographs, kept for future use. The Home hero uses content/hero.ts. */
export const cities: readonly [City, ...City[]] = [
  {
    ...asset("barcelona"),
    alt: "barcelonaAlt",
    width: 2880,
    height: 1620,
    focus: { desktop: "50% 40%", mobile: "48% 40%" },
    tint: 0.36,
    credit: {
      author: "Archie McNicol",
      source: "https://www.pexels.com/photo/an-aerial-view-of-the-city-of-barcelona-18602899/",
      license: "Pexels License",
    },
  },
  {
    ...asset("paris"),
    alt: "parisAlt",
    width: 2880,
    height: 1800,
    focus: { desktop: "45% 10%", mobile: "44% 40%" },
    tint: 0.5,
    credit: {
      author: "Diego F. Parra",
      source: "https://www.pexels.com/photo/paris-with-eiffel-tower-15452274/",
      license: "Pexels License",
    },
  },
  {
    ...asset("dubai"),
    alt: "dubaiAlt",
    width: 2880,
    height: 2040,
    focus: { desktop: "50% 0%", mobile: "50% 40%" },
    tint: 0.44,
    credit: {
      author: "Lloyd Alozie",
      source: "https://www.pexels.com/photo/stunning-view-of-dubai-skyline-at-sunset-35375500/",
      license: "Pexels License",
    },
  },
];
