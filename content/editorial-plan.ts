import type { CategoryId } from "./registry";

export type PlannedTopic = {
  id: string;
  category: CategoryId;
  /** Working title for the editorial team. */
  title: string;
  /** Blog topic in content/routes.ts to file the article under, when one fits. */
  topic?: string;
  status: "planned" | "drafting" | "review";
};

/** Future editorial topics. Nothing here is published; articles go through the blog. */
export const editorialPlan: readonly PlannedTopic[] = [
  { id: "visa-preparation", category: "visa", title: "How to prepare for a visa application", status: "planned" },
  { id: "visa-categories", category: "visa", title: "Understanding different visa categories", status: "planned" },
  { id: "study-documents", category: "visa", title: "Preparing documents for studying abroad", topic: "study", status: "planned" },
  { id: "family-preparation", category: "visa", title: "Family reunification preparation", topic: "family", status: "planned" },
  { id: "residency-procedures", category: "residency", title: "Understanding residency procedures", topic: "residence", status: "planned" },
  { id: "document-mistakes", category: "visa", title: "Common document preparation mistakes", status: "planned" },
  { id: "digital-procedures", category: "digital", title: "Digital administrative procedures", status: "planned" },
];
