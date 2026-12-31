import { routeId, href } from "@/content/routes";
import type { Post } from "@/lib/backend/types";

/** Every address of the staff area. */
export const paths = {
  home: href("en", routeId.home),
  login: "/admin/login/",
  forgot: "/admin/forgot-password/",
  reset: "/admin/reset-password/",
  /** Where an invited person chooses their password. */
  invitation: (id: string) => `/admin/invitation/${encodeURIComponent(id)}/`,
  /** The public form that requests come from. */
  form: href("en", routeId.consultation),
  overview: "/admin/",
  inbox: "/admin/submissions/",
  submission: (id: string) => `/admin/submissions/${encodeURIComponent(id)}/`,
  blog: "/admin/blog/",
  create: "/admin/blog/new/",
  edit: (id: string) => `/admin/blog/${encodeURIComponent(id)}/edit/`,
  article: (post: Pick<Post, "locale" | "slug">) => href(post.locale, routeId.article, post.slug),
  questions: "/admin/questions/",
  checklists: "/admin/checklists/",
  settings: "/admin/settings/",
  admins: "/admin/admins/",
};

/**
 * The staff menu, in order and by group. Labels are `areas`, `leads` and `areaGroups` in
 * messages/staff.ts; icons are in components/admin/menu.ts. `tab` gives an area its own place in the
 * bottom bar of phones, which has room for four; the others are behind "More".
 */
export const staffAreas = [
  { id: "overview", group: "work", superOnly: false, tab: true },
  { id: "inbox", group: "work", superOnly: false, tab: true },
  { id: "blog", group: "content", superOnly: false, tab: true },
  { id: "questions", group: "content", superOnly: false, tab: true },
  { id: "checklists", group: "content", superOnly: false, tab: false },
  { id: "settings", group: "team", superOnly: false, tab: false },
  { id: "admins", group: "team", superOnly: true, tab: false },
] as const;
export type StaffArea = (typeof staffAreas)[number]["id"];
export type StaffGroup = (typeof staffAreas)[number]["group"];

/** The steps a request goes through. A request arrives as `new`; staff move it on. */
export const requestSteps = ["new", "read", "contacted", "progress", "done"] as const;
export type RequestStep = (typeof requestSteps)[number];

/** Periods offered by the overview chart. `group` is how many days each point adds up. */
export const chartRanges = [
  { days: 90, group: 7 },
  { days: 30, group: 3 },
  { days: 7, group: 1 },
] as const;
export const pageSizes = [10, 20, 50] as const;
/** The steps of the article editor and the fields each one asks for. Text is `articleSteps` in messages/staff.ts. */
export const articleSteps = [
  { id: "start", fields: ["locale", "title", "topic", "service"] },
  { id: "write", fields: ["body", "description", "sources"] },
  { id: "photo", fields: ["cover", "alt"] },
  { id: "seo", fields: ["seoTitle", "slug"] },
  { id: "review", fields: [] },
] as const;
/** About how many characters Google shows before it cuts a text. */
export const googleLimits = { title: 60, description: 155 } as const;
export type ArticleStep = (typeof articleSteps)[number]["id"];

/** Remembers whether the side menu is minimised. */
export const sidebarCookie = "sidebar_state";

/** Opens a screen with its form for a new entry. */
const withNew = (path: string) => `${path}?new=1`;
/** What the "Create" button of the overview offers. Text is `creating` in messages/staff.ts. */
export const createActions = [
  { id: "article", href: paths.create, superOnly: false },
  { id: "question", href: withNew(paths.questions), superOnly: false },
  { id: "checklist", href: withNew(paths.checklists), superOnly: false },
  { id: "admin", href: withNew(paths.admins), superOnly: true },
] as const;
export type CreateAction = (typeof createActions)[number]["id"];

/** Filters of the "Needs your attention" card and the kinds of `Activity` in each. */
export const taskGroups = {
  requests: ["urgent", "request"],
  drafts: ["draft"],
  invitations: ["invited"],
} as const;
export type TaskGroup = keyof typeof taskGroups;

/** Entries shown in the overview and notification lists. */
export const overviewLimit = 6;
/** Days after which an unread request is marked as urgent. */
export const waitingDays = 2;

/** What a new password needs. Labels are `password.rules` in messages/staff.ts. */
export const passwordRules = {
  length: /^.{10,}$/,
  letters: /(?=.*\p{Ll})(?=.*\p{Lu})/u,
  number: /\d/,
  symbol: /[^\p{L}\d\s]/u,
} as const;
export type PasswordRule = keyof typeof passwordRules;
