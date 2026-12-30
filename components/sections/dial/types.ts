import type { CategoryId, Intent } from "@/content/registry";

/** A dial entry resolved for one locale. */
export type DialService = {
  id: string;
  title: string;
  description: string;
  alt: string;
  image: { src: string; focus: string };
  href: string;
  serviceCategory: CategoryId | "unsure";
  intent?: Intent;
};
