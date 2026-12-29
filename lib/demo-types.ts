export type Post = {
  id: string;
  locale: "en" | "ar" | "fr" | "es";
  slug: string;
  title: string;
  topic: string;
  cover: string;
  alt: string;
  body: string;
  sources: string;
  service: number;
  seoTitle: string;
  description: string;
  updatedAt?: string;
  /** First publication. */
  publishedAt?: string;
  published: boolean;
};

export type Submission = {
  id: string;
  created: string;
  unread: boolean;
  fields: Record<string, string>;
};

// Future integrations are intentionally separate. Neither port has a live client.
export interface PrivateSheetWriter {
  appendOnce(submission: Submission): Promise<void>;
}

export interface OfficeNotifier {
  notifyOnce(submissionId: string): Promise<void>;
}

export type Staff = {
  id: string;
  email: string;
  role: "editor" | "super";
  pending: boolean;
};

export type InboxFilters = {
  search: string;
  purpose: string;
  language: string;
  date: string;
  status: string;
};
