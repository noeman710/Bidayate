import { checklist, listIds } from "@/content/lists";
import { articlePanels } from "@/content/pages";
import { photoSrc } from "@/content/photos";
import { pageTitle } from "@/content/registry";
import { href, locales, routeId, routes, title, topicIds, type Locale } from "@/content/routes";
import { officeTimeZone, pageSize, wordsPerMinute } from "@/content/site";
import { chartRanges, overviewLimit, paths, waitingDays } from "@/content/staff";
import type { Post, Staff, Submission } from "@/lib/backend/types";
import { config } from "@/lib/config";
import { display } from "@/lib/intake";
import { officeDate, officeDay, officeTime } from "@/lib/office-time";
import { questions, text } from "@/messages/site";
import { fill, panel, ui } from "@/messages/staff";
import type {
  Activity,
  ArticleRow,
  ArticleVersion,
  ChecklistItem,
  Localized,
  Overview,
  PageOption,
  QuestionItem,
  RequestRow,
  SettingsData,
} from "./types";

/**
 * The data behind every staff screen, one function per screen.
 * They read the website's content files. To connect a backend, return the same shapes from it.
 */

const each = (get: (l: Locale) => string) => Object.fromEntries(locales.map((l) => [l, get(l)])) as Localized;
const day = 86_400_000;

export const requestRow = ({ id, created, unread, fields }: Submission): RequestRow => ({
  id,
  created,
  unread,
  date: officeDate(created),
  name: fields.name ?? "",
  email: fields.email ?? "",
  phone: fields.phone ?? "",
  service: fields.purpose ? display("en", "purpose", fields.purpose) : "",
  destination: fields.destination ? display("en", "destination", fields.destination) : "",
  language: fields.language ? display("en", "language", fields.language) : "",
});

/** Requests, published articles and drafts, newest first. Articles published on the same day are one entry. */
function activity(submissions: Submission[], posts: Post[]): Activity[] {
  const dated = written(posts).filter((post) => post.publishedAt ?? post.updatedAt);
  const perDay = Map.groupBy(
    dated.filter((post) => post.published),
    (post) => officeDay(post.publishedAt ?? post.updatedAt!),
  );
  return [
    ...submissions.slice(0, overviewLimit).map((item) => requestActivity(item, item.unread ? "request" : "read")),
    ...[...perDay].map(([on, [post, ...rest]]): Activity => {
      const at = post.publishedAt ?? post.updatedAt!;
      return {
        id: `published-${on}`,
        kind: "published",
        title: rest.length ? fill(said.publishedMany, { count: rest.length + 1 }) : said.published,
        detail: rest.length ? [...new Set([post, ...rest].map(topicName))].join(", ") : post.title,
        at,
        date: officeDate(at),
        href: rest.length ? paths.blog : paths.edit(post.id),
      };
    }),
    ...drafts(dated),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, overviewLimit);
}

const said = panel.activity;
/** Each article once, in the language it was written in. */
const written = (posts: Post[]) => articles(posts).map(([post]) => post);
const topicName = (post: Post) => (post.topic ? title("en", topicIds[post.topic]) : "");

function requestActivity(item: Submission, kind: "urgent" | "request" | "read", detail?: string): Activity {
  const row = requestRow(item);
  return {
    id: item.id,
    kind,
    title: fill(kind === "urgent" ? said.urgent : said.request, { name: row.name }),
    detail: detail ?? row.service,
    at: item.created,
    date: row.date,
    href: paths.submission(item.id),
  };
}

const drafts = (posts: Post[]): Activity[] =>
  posts
    .filter((post) => !post.published)
    .map((post) => {
      const at = post.updatedAt ?? "";
      return {
        id: post.id,
        kind: "draft",
        title: said.draft,
        detail: post.title || ui.untitled,
        at,
        date: at && officeDate(at),
        href: paths.edit(post.id),
      };
    });

/** What needs attention now, most urgent first. `people` is empty for staff who cannot manage the team. */
export function alerts(submissions: Submission[], posts: Post[], people: Staff[], now = Date.now()): Activity[] {
  const waited = (item: Submission) => Math.floor((now - Date.parse(item.created)) / day);
  const [urgent, fresh] = [true, false].map((late) =>
    submissions.filter((item) => item.unread && waited(item) >= waitingDays === late),
  );
  return [
    ...urgent.map((item) => requestActivity(item, "urgent", fill(said.waiting, { count: waited(item) }))),
    ...fresh.map((item) => requestActivity(item, "request")),
    ...drafts(written(posts)),
    ...people
      .filter((person) => person.pending)
      .map((person): Activity => ({
        id: person.id,
        kind: "invited",
        title: said.invited,
        detail: person.email,
        at: "",
        date: "",
        href: paths.admins,
      })),
  ];
}

export function overview(submissions: Submission[], posts: Post[], now = Date.now()): Overview {
  const longest = Math.max(...chartRanges.map((range) => range.days));
  const age = (item: Submission) => (now - Date.parse(item.created)) / day;
  const within = (from: number, to: number) => submissions.filter((item) => age(item) >= from && age(item) < to);
  const perDay = Map.groupBy(submissions, (item) => officeDay(item.created));
  const perService = Map.groupBy(
    submissions.filter((item) => item.fields.purpose),
    (item) => display("en", "purpose", item.fields.purpose),
  );
  const countries = (items: Submission[]) => new Set(items.map((item) => item.fields.destination).filter(Boolean)).size;
  /** `steps` values, one per `size` days, ending today. */
  const trend = (steps: number, size: number, count: (items: Submission[]) => number) =>
    Array.from({ length: steps }, (_, i) => count(within((steps - 1 - i) * size, (steps - i) * size)));
  return {
    unread: submissions.filter((item) => item.unread).length,
    recent: within(0, 30).length,
    previous: within(30, 60).length,
    published: written(posts).filter((post) => post.published).length,
    articles: written(posts).length,
    days: Array.from({ length: longest * 2 }, (_, i) => {
      const iso = new Date(now - (longest * 2 - 1 - i) * day).toISOString();
      return { label: officeDate(iso), count: perDay.get(officeDay(iso))?.length ?? 0 };
    }),
    unreadTrend: trend(7, 1, (items) => items.filter((item) => item.unread).length),
    countriesTrend: trend(9, 10, countries),
    countries: countries(within(0, longest)),
    byService: [...perService]
      .map(([name, items]) => ({ name, count: items.length }))
      .sort((a, b) => b.count - a.count)
      .slice(0, overviewLimit),
    requests: submissions.map(({ id, unread }) => ({ id, unread })),
    activity: activity(submissions, posts),
  };
}

/** The languages of each article, the one staff wrote first. Versions of an article share a slug. */
export const articles = (posts: Post[]): Post[][] =>
  [...Map.groupBy(posts, (post) => post.slug).values()].map((versions) =>
    versions.sort(
      (a, b) =>
        Number(Boolean(a.translatedFrom)) - Number(Boolean(b.translatedFrom)) ||
        locales.indexOf(a.locale) - locales.indexOf(b.locale),
    ),
  );

export const articleVersions = (versions: Post[]): ArticleVersion[] =>
  versions.map(({ id, locale, published, translatedFrom }) => ({
    id,
    locale,
    published,
    automatic: Boolean(translatedFrom),
  }));

/** Names the address of an article whose title has no Latin letters. */
export const articleStamp = (now = new Date().toISOString()) =>
  `${officeDay(now)}-${officeTime(now)}`.replace(/[^\d-]/g, "");

export const articleRow = (versions: Post[]): ArticleRow => {
  const [post] = versions;
  const updated = post.updatedAt ?? post.publishedAt ?? "";
  return {
    id: post.id,
    title: post.title,
    locale: post.locale,
    topic: topicName(post),
    cover: post.cover && photoSrc(post.cover),
    published: post.published,
    versions: articleVersions(versions),
    updated,
    date: updated && officeDate(updated),
  };
};

/** Pages with an address of their own. */
export const pageOptions = (): PageOption[] =>
  Object.entries(routes)
    .filter(([id, [path]]) => !path.includes(":") && +id !== routeId.notFound && +id !== routeId.confirmation)
    .map(([id]) => ({ id, name: pageTitle("en", +id), address: href("en", +id) }));

export const questionItems = (): QuestionItem[] =>
  questions.map(([id, question, answer, page]) => ({
    id,
    question: each((l) => text(l, question)),
    answer: each((l) => text(l, answer)),
    page: String(page),
  }));

export const checklists = (): ChecklistItem[] =>
  listIds.map((id) => {
    const lists = Object.fromEntries(locales.map((l) => [l, checklist(l, id)])) as Record<
      Locale,
      ReturnType<typeof checklist>
    >;
    return {
      id: String(id),
      name: each((l) => title(l, id)),
      address: href("en", routeId.checklist, routes[id][0].split("/").at(-1)),
      scope: each((l) => lists[l].scope),
      roles: Object.keys(lists.en.roles).map((role) => ({
        id: role,
        label: each((l) => lists[l].roles[role].label),
        groups: lists.en.roles[role].groups.map((_, i) => ({
          title: each((l) => lists[l].roles[role].groups[i].title),
          tasks: each((l) => lists[l].roles[role].groups[i].tasks.join("\n")),
        })),
      })),
    };
  });

/** The office has given its address only. The other contact details stay empty. */
export const settings = (): SettingsData => ({
  phone: "",
  whatsapp: "",
  email: "",
  address: each((l) => `${text(l, "street")}, ${text(l, "address")}`),
  hours: each(() => ""),
  siteUrl: config.siteUrl,
  indexable: config.indexable,
  timeZone: officeTimeZone,
  articlesPerPage: pageSize,
  articlesOnHome: articlePanels,
  readingSpeed: wordsPerMinute,
});
