import { sitemapRoute, title, type Locale } from "@/content/routes";
import type { Post } from "@/lib/backend/types";
import { sitemapDirectory } from "@/lib/sitemap";
import { text } from "@/messages/site";
import { PageHero } from "../sections/PageHero";
import { SitemapDirectory } from "../sections/sitemap/SitemapDirectory";

/** The closing invitation is added by PageContent from content/closing.ts. */
export function SitemapPage({ l, posts }: { l: Locale; posts: Post[] }) {
  const heading = title(l, sitemapRoute);
  return (
    <>
      <PageHero l={l} id={sitemapRoute} heading={heading} lead={text(l, "sitemapLead")} />
      <SitemapDirectory label={heading} groups={sitemapDirectory(l, posts)} />
    </>
  );
}
