import { href, type Locale } from "@/content/routes";
import { latestArticles, previews } from "@/lib/articles";
import type { Post } from "@/lib/demo-types";
import { text, type Key } from "@/messages/site";
import { SectionWrapper } from "../../layout/Grid";
import { Button } from "../../ui/Button";
import { CompactArticle } from "./CompactArticle";
import { FeaturedArticle } from "./FeaturedArticle";

/** `chosen` keeps the given order under its own heading. */
export function BlogPreviewSection({ l, posts, chosen }: { l: Locale; posts: Post[]; chosen?: Key }) {
  const [lead, ...rest] = chosen ? previews(l, posts) : latestArticles(l, posts);
  if (!lead) return (
    <SectionWrapper layout="grid" className="blog-preview" aria-labelledby="blog-title">
      <h2 id="blog-title">{text(l, chosen ?? "blogTitle")}</h2>
      <Button href={href(l, 20)} variant="secondary" className="blog-all">{text(l, "allArticles")}</Button>
      <p className="blog-empty">{text(l, "blogEmptyTitle")}. {text(l, "blogEmptyLead")}</p>
      <div className="actions">
        <Button href={href(l, 2)} showArrow>{text(l, "explore")}</Button>
      </div>
    </SectionWrapper>
  );
  return (
    <SectionWrapper layout="grid" className="blog-preview" aria-labelledby="blog-title">
      <h2 id="blog-title">{text(l, chosen ?? "blogTitle")}</h2>
      <Button href={href(l, 20)} variant="secondary" className="blog-all">{text(l, "allArticles")}</Button>
      <FeaturedArticle article={lead} />
      {rest.length > 0 && (
        <ul className="compact-list" data-count={rest.length}>
          {rest.map(article => <CompactArticle key={article.id} article={article} />)}
        </ul>
      )}
    </SectionWrapper>
  );
}
