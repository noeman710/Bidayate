import { routeId, href, type Locale } from "@/content/routes";
import { pageTitle as title } from "@/content/registry";
import { articlePanels } from "@/content/pages";
import { latestArticles, previews } from "@/lib/articles";
import type { Post } from "@/lib/backend/types";
import { text, type Key } from "@/messages/site";
import { SectionWrapper } from "../../layout/Grid";
import { ArticleLink } from "../../ui/ArticleLink";
import { Button } from "../../ui/Button";
import { SidewaysScroll } from "../SidewaysScroll";
import { SectionHead } from "../inner/Sections";
import { ArticleImage } from "./ArticleImage";
import { PreparationGuides } from "./PreparationGuides";

/** The preparation lists as guides. `about` puts the lists for these services first. */
export function GuidesSection({ l, about }: { l: Locale; about?: readonly number[] }) {
  return (
    <SectionWrapper className="guides" aria-labelledby="guides-title">
      <SectionHead id="guides-title" heading={text(l, "blogTitle")} lead={text(l, "listLead")}>
        <Button href={href(l, routeId.checklists)} variant="secondary">
          {title(l, routeId.checklists)}
        </Button>
      </SectionHead>
      <PreparationGuides l={l} first={about} />
    </SectionWrapper>
  );
}

/** Articles that travel sideways as the page scrolls. `chosen` keeps the given order under its own heading. Without articles, `about` picks guides instead. */
export function BlogPreviewSection({
  l,
  posts,
  chosen,
  about,
}: {
  l: Locale;
  posts: Post[];
  chosen?: Key;
  about?: readonly number[];
}) {
  const articles = chosen ? previews(l, posts, articlePanels) : latestArticles(l, posts, articlePanels);
  if (!articles.length) return about ? <GuidesSection l={l} about={about} /> : null;
  return (
    <SectionWrapper className="blog-preview" aria-labelledby="blog-title">
      <SidewaysScroll
        head={
          <SectionHead id="blog-title" heading={text(l, chosen ?? "latestArticles")} lead={text(l, "blogIntro")}>
            <Button href={href(l, routeId.blog)} variant="secondary" className="blog-all">
              {text(l, "allArticles")}
            </Button>
          </SectionHead>
        }
      >
        {articles.map((article) => (
          <li key={article.id}>
            <ArticleLink href={article.href} className="featured-link">
              <ArticleImage cover={article.cover} alt={article.alt} sizes="(max-width: 767px) 84vw, 720px" />
              <h3>{article.title}</h3>
              {article.date && <time dateTime={article.date}>{article.dateLabel}</time>}
            </ArticleLink>
          </li>
        ))}
      </SidewaysScroll>
    </SectionWrapper>
  );
}
