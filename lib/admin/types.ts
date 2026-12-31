import type { Locale } from "@/content/routes";

/** What each staff screen shows and edits. lib/admin/data.ts fills these from the website's content. */

/** The same text in every language of the website. */
export type Localized = Record<Locale, string>;

/** Staff write in one language. `pending` lists the languages that still need a new translation of it. */
export type Translated = { pending?: Locale[] };

/** A page that questions can link to. */
export type PageOption = { id: string; name: string; address: string };

export type RequestRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  destination: string;
  language: string;
  /** ISO date, for sorting. */
  created: string;
  date: string;
  unread: boolean;
};

/** One language of an article. */
export type ArticleVersion = {
  id: string;
  locale: Locale;
  published: boolean;
  /** Made by automatic translation, not written by a person. */
  automatic: boolean;
};

export type ArticleRow = {
  id: string;
  title: string;
  locale: Locale;
  topic: string;
  /** Empty until a draft has one. */
  cover: string;
  published: boolean;
  versions: ArticleVersion[];
  /** ISO date, for sorting. */
  updated: string;
  date: string;
};

export type QuestionItem = Translated & { id: string; question: Localized; answer: Localized; page: string };

export type ChecklistRole = {
  id: string;
  label: Localized;
  /** One task per line. */
  groups: { title: Localized; tasks: Localized }[];
};
export type ChecklistItem = Translated & {
  id: string;
  name: Localized;
  /** Its page on the website. A new checklist does not have one yet. */
  address?: string;
  scope: Localized;
  roles: ChecklistRole[];
};

export type SettingsData = Translated & {
  phone: string;
  whatsapp: string;
  email: string;
  address: Localized;
  hours: Localized;
  siteUrl: string;
  indexable: boolean;
  timeZone: string;
  articlesPerPage: number;
  articlesOnHome: number;
  readingSpeed: number;
};

/** Something that happened or needs attention. The kind decides its colour and icon. */
export type Activity = {
  id: string;
  kind: "urgent" | "request" | "read" | "draft" | "invited" | "published";
  title: string;
  detail: string;
  /** ISO date. */
  at: string;
  date: string;
  href: string;
};

export type Overview = {
  unread: number;
  recent: number;
  previous: number;
  published: number;
  articles: number;
  /** Requests per day, oldest first: twice the longest period, so each can be compared with the one before. */
  days: { label: string; count: number }[];
  /** Small lines in the cards, oldest first. */
  unreadTrend: number[];
  countriesTrend: number[];
  countries: number;
  byService: { name: string; count: number }[];
  requests: Pick<RequestRow, "id" | "unread">[];
  activity: Activity[];
};
