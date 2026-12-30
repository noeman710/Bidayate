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
  { id: "first-consultation", category: "visa", title: "How to prepare for your first visa consultation", status: "review" },
  { id: "family-preparation", category: "visa", title: "Preparing to join a family member abroad", topic: "family", status: "review" },
  { id: "study-documents", category: "visa", title: "What to organize before a student visa request", topic: "study", status: "review" },
  { id: "digital-procedures", category: "digital", title: "A simpler way to organize your administrative documents", status: "review" },
  { id: "visa-categories", category: "visa", title: "Understanding different visa categories", status: "planned" },
  { id: "residency-procedures", category: "residency", title: "Understanding residency procedures", topic: "residence", status: "planned" },
];
