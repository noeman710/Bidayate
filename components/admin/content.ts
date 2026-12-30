import { routeId, href, type Locale } from "@/content/routes";
import type { Post } from "@/lib/backend/types";

export const paths = {
  home: href("en", routeId.home),
  login: "/admin/login/",
  forgot: "/admin/forgot-password/",
  reset: "/admin/reset-password/",
  inbox: "/admin/submissions/",
  submission: (id: string) => `/admin/submissions/${encodeURIComponent(id)}/`,
  blog: "/admin/blog/",
  create: "/admin/blog/new/",
  edit: (id: string) => `/admin/blog/${encodeURIComponent(id)}/edit/`,
  article: (post: Post) => href(post.locale, routeId.article, post.slug),
  admins: "/admin/admins/",
};

export const areas = { inbox: "Submitted requests", blog: "Blog", admins: "Administrators" };
export const leads = {
  inbox: "View consultation requests received through the website.",
  blog: "Manage the articles that appear on the Bidayate website.",
  admins: "Manage who can access the Bidayate workspace.",
};
export const roles = { editor: "Administrator", super: "Super administrator" };
export const access = {
  login: {
    title: "Sign in to Bidayate",
    button: "Sign in",
    pending: "Signing in…",
    description: "Use your administrator account to access the workspace.",
    link: paths.forgot,
    linkText: "Forgot password?",
  },
  forgot: {
    title: "Reset your password",
    button: "Send reset instructions",
    pending: "Sending…",
    description:
      "Enter your account email address to request password reset instructions. Email delivery is not connected yet, so a local reset link is shown for this workspace.",
    link: paths.login,
    linkText: "Back to sign in",
  },
  reset: {
    title: "Reset your password",
    button: "Save new password",
    pending: "Saving…",
    description:
      "This workspace signs the selected account out on all devices. A new password is not collected until authentication is connected.",
    link: paths.forgot,
    linkText: "Request a new link",
  },
};

export const messages = {
  denied: "You don't have permission to access this page.",
  expired: "This reset link is invalid or has expired. Request a new link.",
  reset: "The account can sign in again.",
  signedIn: "Signed in to the workspace.",
  signedOut: "Signed out.",
  inactive: "That account is not available. Choose another account.",
  restored: "Local workspace data restored. All staff sessions have ended.",
  invited: "Administrator added. No invitation email was sent.",
  invalid: "Enter a valid email address and choose a role.",
  duplicate: "An administrator with this email address already exists.",
  removed: "Administrator access removed.",
  protected: "Keep at least one super administrator with access to the workspace.",
  missing: "This record is no longer available. Refresh the list and try again.",
  draft: "Draft saved.",
  published: "Article published.",
  unpublished: "Article unpublished.",
  deleted: "Article deleted.",
};
export type Notice = keyof typeof messages;
export type Query = Promise<Record<string, string | string[] | undefined>>;

export const ui = {
  site: "Bidayate home",
  workspace: "Staff workspace",
  menu: "Open staff navigation",
  close: "Close",
  cancel: "Cancel",
  confirm: "Confirm",
  signOut: "Sign out",
  account: "Account",
  demo: "Workspace",
  loading: "Loading workspace…",
  pending: "Working…",
  error: "We couldn't load the requests. Please try again.",
  retry: "Try again",
  notFound: "Staff record not found",
  unavailable: "Staff access is only available on this computer.",
  resetLink: "Your reset link is ready for 10 minutes.",
  startReset: "Open reset link",
  noRecords: "No requests match your search.",
  emptyInbox: "No requests yet",
  emptyInboxLead: "Consultation requests will appear here when they are received.",
  emptyBlog: "No articles yet",
  emptyBlogLead: "Create your first article to get started.",
  notProvided: "Not provided",
  clear: "Clear filters",
  clearSearch: "Clear search",
  any: "All",
  filter: "Apply filters",
  search: "Search",
  purpose: "Purpose",
  date: "Date",
  language: "Language",
  status: "Status",
  name: "Contact",
  read: "Read",
  unread: "Unread",
  markRead: "Mark as read",
  markUnread: "Mark as unread",
  back: "Back to submissions",
  received: "Received",
  time: "Dates and times use Laayoune time.",
  invite: "Add administrator",
  inviteCopy:
    "Enter the details of the person who needs access to the workspace. No invitation email is sent until authentication is connected.",
  addStaff: "Add administrator",
  role: "Role",
  email: "Email address",
  action: "Action",
  remove: "Remove access",
  removeCopy: "This person will lose access to the workspace.",
  last: "Last super administrator",
  active: "Active",
  invited: "Pending",
  restore: "Reset local data",
  restoreCopy:
    "This removes local workspace changes, restores the isolated development records and signs out every staff account.",
  newPost: "New article",
  editPost: "Edit article",
  view: "View public article",
  backBlog: "Back to blog",
  published: "Published",
  draft: "Draft",
  publish: "Publish article",
  update: "Save changes",
  unpublish: "Unpublish",
  save: "Save draft",
  preview: "Preview article",
  delete: "Delete article",
  deleteCopy: "Delete this article? This will remove the article from the workspace:",
  bodyHint:
    "Start each section with a heading, then a paragraph on the next line. Leave a blank line between sections.",
  slugHint: "Use lowercase English letters, numbers and single hyphens.",
  sourcesHint: "Cite verified sources. Sources appear as plain text.",
  required: "Complete the required fields to save a draft. Complete all fields before publishing.",
  invalidPost: "Some article details are missing or too long. Review the fields and try again.",
  invalidSlug: "Use only lowercase letters, numbers and single hyphens in the slug. The word “category” is reserved.",
  invalidBody: "Add a heading and a paragraph on the next line in every section.",
  duplicateSlug: "An article already uses this slug in that language.",
  untitled: "Untitled article",
};

export const postLabels = {
  title: "Title",
  slug: "Slug",
  locale: ui.language,
  topic: "Topic",
  cover: "Cover image",
  alt: "Alt text",
  body: "Body",
  sources: "Sources",
  service: "Related service",
  seoTitle: "SEO title",
  description: "Description",
};
export const topics = ["family", "study", "business", "work", "residence"] as const;
export const covers = [
  "hero",
  "family",
  "study",
  "work",
  "spain",
  "street",
  "office",
  "team",
  "documents",
  "phone",
  "business",
  "household",
  "neighborhood",
  "letters",
  "visa-consultation",
  "family-preparation",
  "student-preparation",
  "digital-documents",
] as const;
export { photoSrc as photo } from "@/content/photos";
export const sections = (body: string) =>
  body
    .trim()
    .split(/\n[ \t]*\n+/)
    .map((section) => {
      const [heading, ...text] = section.trim().split("\n");
      return { heading, paragraph: text.join("\n").trim() };
    });

/** Placeholders, guidance and inline validation for staff forms. */
export const guidance = {
  account: { placeholder: "Select an account", error: "Select an account to continue." },
  email: {
    placeholder: "Enter your email address",
    hint: "Enter the administrator’s email address.",
    missing: "Enter the new administrator’s email address to continue.",
    error: "Enter a valid email address.",
  },
  role: {
    placeholder: "Select a role",
    hint: "Editors manage submissions and articles. Super admins can also manage staff access.",
    error: "Select a role to continue.",
  },
  search: { label: "Search requests", placeholder: "Search by name or email" },
  any: { purpose: "All purposes", language: "All languages", status: "All statuses", date: "Any date" },
  choices: {
    locale: {
      placeholder: "Select the article language",
      hint: "Write every text field in this language.",
      error: "Select the article language to continue.",
    },
    topic: { placeholder: "Select a topic", error: "Select a topic to continue." },
    cover: { placeholder: "Select a cover image", error: "Select a cover image to continue." },
    service: { placeholder: "Select a related service", error: "Select a related service to continue." },
  },
  post: {
    title: { error: "Enter an article title to continue.", publish: "Enter an article title to publish." },
    slug: { placeholder: "e.g. preparing-for-your-consultation", publish: "Enter a slug to publish." },
    alt: {
      hint: "Describe the cover image for people using a screen reader.",
      publish: "Describe the cover image to publish.",
    },
    body: { publish: "Write the article body to publish." },
    sources: { publish: "Add your sources to publish." },
    seoTitle: { hint: "Shown in browser tabs and search results.", publish: "Enter an SEO title to publish." },
    description: {
      hint: "A one or two sentence summary for article cards and search results.",
      publish: "Enter a description to publish.",
    },
  },
};

/** Examples in the language of the article being written. */
export const postExamples: Record<
  Locale,
  Record<"title" | "alt" | "body" | "sources" | "seoTitle" | "description", string>
> = {
  en: {
    title: "e.g. Preparing for your first consultation",
    alt: "e.g. Two people reviewing notes at a table",
    body: "Before your appointment\nWrite down your goal and any important dates.",
    sources: "e.g. Official guidance from the relevant authority",
    seoTitle: "e.g. How to prepare for a consultation",
    description: "e.g. A short guide to what to bring and ask at your first consultation.",
  },
  ar: {
    title: "مثال: كيف تستعد لاستشارتك الأولى",
    alt: "مثال: شخصان يراجعان ملاحظات على طاولة",
    body: "قبل موعدك\nدوّن هدفك وأي مواعيد مهمة.",
    sources: "مثال: إرشاد رسمي من الجهة المختصة",
    seoTitle: "مثال: الاستعداد للاستشارة",
    description: "مثال: دليل قصير لما يجب تحضيره وسؤاله في استشارتك الأولى.",
  },
  fr: {
    title: "Ex. : Préparer votre première consultation",
    alt: "Ex. : Deux personnes relisant des notes à une table",
    body: "Avant votre rendez-vous\nNotez votre objectif et les dates importantes.",
    sources: "Ex. : Consignes officielles de l’autorité compétente",
    seoTitle: "Ex. : Bien préparer sa consultation",
    description: "Ex. : Un guide court sur ce qu’il faut préparer et demander lors d’une première consultation.",
  },
  es: {
    title: "Ej.: Cómo preparar tu primera consulta",
    alt: "Ej.: Dos personas revisando notas en una mesa",
    body: "Antes de tu cita\nAnota tu objetivo y las fechas importantes.",
    sources: "Ej.: Orientación oficial de la autoridad competente",
    seoTitle: "Ej.: Prepara tu consulta",
    description: "Ej.: Una guía breve sobre qué preparar y preguntar en tu primera consulta.",
  },
};
