import { href, type Locale } from "@/content/routes";
import { latestArticles } from "@/lib/articles";
import type { Post } from "@/lib/demo-types";
import { text } from "@/messages/site";
import { SectionWrapper } from "../../layout/Grid";
import { Button } from "../../ui/Button";
import { CompactArticle } from "./CompactArticle";
import { FeaturedArticle } from "./FeaturedArticle";

export function BlogPreviewSection({ l, posts }: { l: Locale; posts: Post[] }) {
  const [lead, ...rest] = latestArticles(l, posts);
  if (!lead) return null;
  return (
    <SectionWrapper layout="grid" className="blog-preview" aria-labelledby="blog-title">
      <h2 id="blog-title">{text(l, "blogTitle")}</h2>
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
