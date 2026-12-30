import { backend } from "@/lib/backend";
import { sitemapEntries } from "@/lib/public";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  return sitemapEntries(await backend.posts.published());
}
