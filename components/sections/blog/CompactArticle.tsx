import type { ArticlePreview } from "@/lib/articles";
import { ArticleLink } from "../../ui/ArticleLink";
import { ArticleImage } from "./ArticleImage";

export function CompactArticle({ article }: { article: ArticlePreview }) {
  return (
    <li className="compact-article">
      <ArticleLink href={article.href} className="compact-link">
        <ArticleImage cover={article.cover} alt={article.alt} sizes="(max-width: 767px) 160px, 320px" />
        <div className="compact-copy">
          <h3>{article.title}</h3>
          {article.excerpt && <p>{article.excerpt}</p>}
          {article.date && <time dateTime={article.date}>{article.dateLabel}</time>}
        </div>
      </ArticleLink>
    </li>
  );
}
