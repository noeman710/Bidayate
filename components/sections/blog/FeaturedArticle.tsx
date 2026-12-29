import type { ArticlePreview } from "@/lib/articles";
import { ArticleLink } from "../../ui/ArticleLink";
import { ArticleImage } from "./ArticleImage";

export function FeaturedArticle({ article }: { article: ArticlePreview }) {
  return (
    <article className="featured-article">
      <ArticleLink href={article.href} className="featured-link">
        <ArticleImage cover={article.cover} alt={article.alt} sizes="(max-width: 1023px) 100vw, (max-width: 2000px) 50vw, 960px" />
        <h3>{article.title}</h3>
        {article.excerpt && <p>{article.excerpt}</p>}
        {article.date && <time dateTime={article.date}>{article.dateLabel}</time>}
      </ArticleLink>
    </article>
  );
}
