import { articleSections } from "@/lib/article-rules";
import { Fragment } from "react";
import { routeId, href, slugOf, topicIds, type Locale } from "@/content/routes";
import { isHidden, pageTitle as title } from "@/content/registry";
import { destinationForArticle, destinationForService } from "@/content/destinations";
import { checklist, listIds } from "@/content/lists";
import { stages, service } from "@/content/services";
import { officeTimeZone, pageSize, wordsPerMinute } from "@/content/site";
import { cardPhoto } from "@/content/pages";
import { previews } from "@/lib/articles";
import { questions, text } from "@/messages/site";
import type { Post } from "@/lib/backend/types";
import { Consult, Share } from "../ui/Actions";
import { Breadcrumb } from "../layout/Breadcrumb";
import { PageHero, Photo } from "../sections/PageHero";
import { BlogPreviewSection } from "../sections/blog/BlogPreviewSection";
import { ArticleGrid, Chips, Related, SectionHead, Tiles } from "../sections/inner/Sections";
import { PreparationGuides } from "../sections/blog/PreparationGuides";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { AnchorLink, AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Pagination } from "../ui/Notice";
import { Decision, Tasks } from "./Decisions";
import { SectionWrapper } from "../layout/Grid";
import { Filters, Answers, type Query } from "./Filters";

type Props = {
  l: Locale;
  id: number;
  query: Query;
  posts: Post[];
  slug: string;
  heading: string;
  list?: number;
  topic?: number;
  post?: Post;
};
const jump = (l: Locale, id: number) => (
  <AnimatedTextLink className="jump" variant="emphasis" href={href(l, id)}>
    {title(l, id)}
  </AnimatedTextLink>
);
const contents = (l: Locale, items: [string, string][]) => (
  <nav className="contents" aria-label={text(l, "contents")}>
    <h2>{text(l, "contents")}</h2>
    {items.map(([target, label]) => (
      <AnchorLink key={target} href={`#${target}`}>
        {label}
      </AnchorLink>
    ))}
  </nav>
);

function Article({ l, posts, post: p }: { l: Locale; posts: Post[]; post: Post }) {
  const sections = articleSections(p.body);
  const others = posts
    .filter((post) => post.id !== p.id && (!isHidden(post.service) || post.topic === p.topic))
    .sort((x, y) => Number(y.topic === p.topic) - Number(x.topic === p.topic));
  const isStudy = p.service === routeId.study;
  const date = p.publishedAt ?? p.updatedAt;
  const minutes = Math.max(1, Math.round(p.body.split(/\s+/).length / wordsPerMinute));
  return (
    <>
      <div className="page-hero">
        <Breadcrumb l={l} id={routeId.article} current={p.title} topic={p.topic} />
        <header className="article-hero">
          <h1>{p.title}</h1>
          <p>{p.description}</p>
          <div className="article-meta">
            <span>{text(l, "author")}</span>
            {date && (
              <time dateTime={date}>
                {new Intl.DateTimeFormat(l, { dateStyle: "long", timeZone: officeTimeZone }).format(new Date(date))}
              </time>
            )}
            <span>{text(l, "readTime").replace("{n}", new Intl.NumberFormat(l).format(minutes))}</span>
          </div>
          <Photo name={p.cover} alt={p.alt} wide priority />
        </header>
      </div>
      <SectionWrapper as="article" layout="aside" className="article">
        {contents(
          l,
          sections.map(({ heading }, i) => [`part-${i}`, heading]),
        )}
        <div className="reader stack">
          {sections.map(({ heading, paragraph }, i) => (
            <Fragment key={i}>
              <h2 id={`part-${i}`}>{heading}</h2>
              {paragraph.split("\n").map((line, j) => (
                <p key={j}>{line}</p>
              ))}
            </Fragment>
          ))}
          {p.sources && (
            <p className="source" dir="auto">
              {p.sources}
            </p>
          )}
          <div className="actions reader-end">
            {!isStudy && (
              <Consult
                l={l}
                showArrow
                intent={{
                  purpose: String(p.service),
                  destination: destinationForArticle(p.slug) ?? destinationForService(p.service),
                }}
              />
            )}
            <Share l={l} />
          </div>
        </div>
      </SectionWrapper>
      {isStudy && (
        <Decision
          l={l}
          id={routeId.study}
          options={stages(l, routeId.study)}
          question={service(l, routeId.study).question}
          tips={service(l, routeId.study).tips}
          list={checklist(l, routeId.study)}
        />
      )}
      <BlogPreviewSection l={l} posts={others} chosen="moreGuides" />
      <Related l={l} ids={[p.service, listIds.includes(p.service) ? routeId.faq : routeId.checklists]} />
    </>
  );
}
export function Resources({ l, id, query, slug, posts, post, heading, list, topic }: Props) {
  const term = (query.q ?? "").trim().toLocaleLowerCase(l);
  const matches = (s: string) => s.toLocaleLowerCase(l).includes(term);
  const empty = (
    <div className="empty">
      <span className="badge-icon">
        <Icon name="search" size={26} />
      </span>
      <h2>
        {id === routeId.faq ? text(l, "faqEmpty") : posts.length ? text(l, "noArticles") : text(l, "blogEmptyTitle")}
      </h2>
      <p>
        {id === routeId.faq ? text(l, "faqEmpty") : posts.length ? text(l, "noArticlesLead") : text(l, "blogEmptyLead")}
      </p>
      {posts.length || id === routeId.faq || id === routeId.checklists ? (
        <Button variant="inverse" href={href(l, id === routeId.blogTopic ? routeId.blog : id)} scroll={false}>
          {text(l, "reset")}
        </Button>
      ) : (
        <div className="actions">
          <Button href={href(l, routeId.services)} showArrow>
            {text(l, "explore")}
          </Button>
          <Consult l={l} showArrow />
        </div>
      )}
    </div>
  );
  if (post) return <Article l={l} post={post} posts={posts} />;
  if (list) {
    const data = checklist(l, list);
    return (
      <>
        <PageHero
          l={l}
          id={id}
          heading={text(l, "listTitle").replace("{purpose}", heading)}
          lead={text(l, "listDetailLead")}
          media={cardPhoto(list)}
        >
          <div className="actions">
            <Button href="#tasks" showArrow>
              {text(l, "startList")}
            </Button>
            {jump(l, list)}
          </div>
        </PageHero>
        <Tasks key={list} l={l} id={list} list={data} initial={query.role} stage={query.stage} />
      </>
    );
  }
  if (id === routeId.privacy || id === routeId.terms) {
    return (
      <>
        <PageHero l={l} id={id} heading={heading} lead={text(l, id === routeId.privacy ? "privacy" : "terms")} />
        <SectionWrapper as="article" layout="aside" className="article policy">
          {contents(
            l,
            id === routeId.privacy
              ? [
                  ["use", text(l, "privateData")],
                  ["purpose", text(l, "purposeHeading")],
                  ["questions", text(l, "questionsHeading")],
                ]
              : [
                  ["scope", text(l, "responsibilities")],
                  ["requests", text(l, "talkQuestion")],
                  ["info", text(l, "yourInfo")],
                  ["contact", title(l, routeId.contact)],
                ],
          )}
          <div className="reader stack">
            {id === routeId.privacy ? (
              <>
                <h2 id="use">{text(l, "privateData")}</h2>
                <p>{text(l, "privacyUse")}</p>
                <h2 id="purpose">{text(l, "purposeHeading")}</h2>
                <p>{text(l, "privacyPurpose")}</p>
                <h2 id="questions">{text(l, "questionsHeading")}</h2>
                <p>{text(l, "privacyQuestions")}</p>
              </>
            ) : (
              <>
                <h2 id="scope">{text(l, "responsibilities")}</h2>
                <p>{text(l, "termsScope")}</p>
                <h2 id="requests">{text(l, "talkQuestion")}</h2>
                <p>{text(l, "termsRequests")}</p>
                <h2 id="info">{text(l, "yourInfo")}</h2>
                <p>{text(l, "termsInfo")}</p>
                <h2 id="contact">{title(l, routeId.contact)}</h2>
                <p>{text(l, "termsContact")}</p>
                <p>{text(l, "authority")}</p>
              </>
            )}
          </div>
        </SectionWrapper>
      </>
    );
  }
  if (id === routeId.faq) {
    const keys = questions
      .filter(([, q, a, n]) => (!query.topic || query.topic === String(n)) && matches(text(l, q) + " " + text(l, a)))
      .map(([k]) => k);
    return (
      <>
        <PageHero l={l} id={id} heading={heading} lead={text(l, "faqLeadPage")}>
          <div className="actions">
            <Button href="#answers" showArrow>
              {text(l, "findAnswer")}
            </Button>
            {jump(l, routeId.contact)}
          </div>
        </PageHero>
        <SectionWrapper id="answers" layout="grid" className="faq-section faq-page" aria-labelledby="faq-title">
          <div className="copy">
            <h2 id="faq-title">{text(l, "findAnswer")}</h2>
            <p>{text(l, "faqLead")}</p>
          </div>
          <div className="faq-list">
            <Filters
              l={l}
              query={query}
              id={id}
              count={keys.length}
              options={Object.fromEntries(questions.map(([, , , n]) => [n, title(l, n)]))}
            />
            {keys.length ? <Answers l={l} query={query} keys={keys} /> : empty}
          </div>
          <div className="faq-more">
            <h3>{text(l, "menuResourcesTitle")}</h3>
            <p>{text(l, "menuResourcesCaption")}</p>
            <Button href={href(l, routeId.blog)} showArrow>
              {text(l, "menuResourcesAction")}
            </Button>
          </div>
        </SectionWrapper>
      </>
    );
  }
  if (id === routeId.checklists) {
    const lists = listIds.filter((n) => !isHidden(n)).map((n) => ({ n, ...checklist(l, n) }));
    const roles = Object.fromEntries(lists.flatMap(({ roles }) => Object.entries(roles).map(([k, r]) => [k, r.label])));
    const items = lists
      .filter(
        ({ n, roles }) =>
          (!query.topic || query.topic === String(n)) && (!query.role || Object.hasOwn(roles, query.role)),
      )
      .map(({ n, scope, roles }) => ({
        href: href(l, routeId.checklist, slugOf(n)) + (query.role ? `?role=${encodeURIComponent(query.role)}` : ""),
        name: title(l, n),
        detail:
          scope +
          " " +
          Object.values(roles)
            .map((r) => r.label)
            .join(" / "),
        image: cardPhoto(n),
      }));
    return (
      <>
        <PageHero l={l} id={id} heading={text(l, "listsTitle")} lead={text(l, "listLead")}>
          <div className="actions">
            <Button href="#results" showArrow>
              {text(l, "startList")}
            </Button>
            {jump(l, routeId.faq)}
          </div>
        </PageHero>
        <SectionWrapper id="results" className="results" aria-label={heading}>
          <Filters
            l={l}
            id={id}
            count={items.length}
            options={Object.fromEntries(listIds.filter((n) => !isHidden(n)).map((n) => [n, title(l, n)]))}
            roles={roles}
            query={query}
          />
          {items.length ? <Tiles l={l} items={items} /> : empty}
        </SectionWrapper>
      </>
    );
  }
  const selected = topic ? slug : query.topic;
  const ordered = [...posts].sort((x, y) => Number(isHidden(x.service)) - Number(isHidden(y.service)));
  const filtered = ordered.filter(
    (p) => (!selected || p.topic === selected) && matches([p.title, p.description, p.body].join(" ")),
  );
  const pages = Math.ceil(filtered.length / pageSize);
  const page = Math.max(1, Math.min(pages, Math.floor(Number(query.page)) || 1));
  const items = previews(l, filtered.slice((page - 1) * pageSize, page * pageSize), pageSize).map((a) => ({
    href: a.href,
    image: a.cover,
    name: a.title,
    detail: a.excerpt,
    alt: a.alt,
    date: a.date,
    dateLabel: a.dateLabel,
  }));
  const options = Object.fromEntries(
    Object.entries(topicIds)
      .filter(([, n]) => !isHidden(n))
      .map(([k, n]) => [k, title(l, n)]),
  );
  return (
    <>
      <PageHero
        l={l}
        id={id}
        heading={topic ? heading : text(l, "blogTitle")}
        lead={topic ? text(l, "topicLead").replace("{topic}", heading) : text(l, "blogLead")}
        media={topic ? cardPhoto(topic) : undefined}
      >
        <div className="actions">
          {topic ? (
            <>
              <Button href={href(l, topic)} showArrow>
                {title(l, topic)}
              </Button>
              {jump(l, routeId.blog)}
            </>
          ) : (
            <>
              <Button href={href(l, routeId.checklists)} showArrow>
                {title(l, routeId.checklists)}
              </Button>
              {jump(l, routeId.faq)}
            </>
          )}
        </div>
      </PageHero>
      <SectionWrapper id="results" className="results" aria-label={heading}>
        {posts.length > 0 && (
          <Filters
            l={l}
            id={id}
            count={filtered.length}
            slug={topic ? slug : undefined}
            options={options}
            query={query}
          />
        )}
        {items.length ? (
          <ArticleGrid items={items} />
        ) : posts.length ? (
          empty
        ) : (
          <>
            <SectionHead id="guides-title" heading={text(l, "listsTitle")} lead={text(l, "listLead")} />
            <PreparationGuides l={l} first={topic ? [topic] : []} />
          </>
        )}
        {pages > 1 && (
          <Pagination
            label={title(l, routeId.blog)}
            page={page}
            pages={pages}
            format={(n) => new Intl.NumberFormat(l).format(n)}
            href={(n) =>
              href(l, id, slug) +
              "?" +
              new URLSearchParams({ q: query.q ?? "", topic: selected ?? "", page: String(n) })
            }
          />
        )}
      </SectionWrapper>
      <SectionWrapper className="topics" aria-labelledby="topics-title">
        <SectionHead id="topics-title" heading={text(l, "browseTopics")} />
        <Chips
          items={Object.keys(options)
            .filter((k) => !topic || k !== slug)
            .map((k) => ({ href: href(l, routeId.blogTopic, k), name: options[k] }))}
        />
      </SectionWrapper>
    </>
  );
}
