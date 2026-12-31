import type { Metadata } from "next";
import load from "next/dynamic";
import { notFound } from "next/navigation";
import { Consultation, Receipt } from "@/components/consultation/Flow";
import { PageContent } from "@/components/sections/PageCTA";
import { PageSections } from "@/components/sections/registry";
import { Destination } from "@/components/templates/Destination";
import { NotFoundView } from "@/components/templates/NotFoundView";
import { Resources } from "@/components/templates/Resources";
import { Service } from "@/components/templates/Service";
import { SitemapPage } from "@/components/templates/SitemapPage";
import { closingFor } from "@/content/closing";
import { countryPhoto, destinationByRoute } from "@/content/destinations";
import { listIds } from "@/content/lists";
import { pageSections } from "@/content/page-sections";
import { isUploaded, photoSrc } from "@/content/photos";
import { href, isServicePage, routeId } from "@/content/routes";
import { brand, covers } from "@/content/site";
import { backend } from "@/lib/backend";
import { config } from "@/lib/config";
import { isPreview } from "@/lib/preview";
import { alternatives, resolve } from "@/lib/public";
import { titleCase } from "@/lib/title";
import { text } from "@/messages/site";

const Preview = process.env.NODE_ENV === "development" ? load(() => import("@/components/dev/ComponentPreview")) : null;

type Query = Record<string, string | undefined>;
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const all = await backend.posts.published();
  const { l, id, post, slug, heading, description, seoTitle, country } = resolve((await params).path ?? [], all);
  const title = titleCase(
    l,
    seoTitle || (id === routeId.home ? text(l, "homeTitle") : `${post?.seoTitle || heading} | ${brand}`),
  );
  const url = config.siteUrl + href(l, id || routeId.notFound, slug);
  // Social networks need the address of a file.
  const cover =
    (post && !isUploaded(post.cover) && post.cover) || (country && countryPhoto(country.id)) || covers[id] || "office";
  const listed = id && id !== routeId.notFound && id !== routeId.confirmation;
  return {
    title,
    description,
    robots: config.indexable && listed ? undefined : { index: false, follow: false },
    alternates: listed ? { canonical: url, languages: alternatives(id, slug, all) } : undefined,
    openGraph: { title, description, url, locale: l, images: [`${config.siteUrl}${photoSrc(cover)}`] },
  };
}

/** Picks the template for a page. Main pages are lists of sections, see content/page-sections.ts. */
function Content({ page, query }: { page: ReturnType<typeof resolve>; query: Query }) {
  const { l, id, posts, country } = page;
  if (pageSections[id]) return <PageSections l={l} id={id} posts={posts} />;
  if (isServicePage(id)) return <Service l={l} id={id} posts={posts} stage={query.stage} />;
  if (country || destinationByRoute(id)) return <Destination l={l} id={id} posts={posts} country={country} />;
  switch (id) {
    case routeId.notFound:
      return <NotFoundView l={l} />;
    case routeId.sitemap:
      return <SitemapPage l={l} posts={posts} />;
    case routeId.consultation:
      return <Consultation locale={l} lists={listIds} />;
    case routeId.confirmation:
      return <Receipt locale={l} lists={listIds} />;
    default:
      return <Resources {...page} query={query} />;
  }
}

export default async function Page({ params, searchParams }: Props) {
  const path = (await params).path ?? [];
  if (Preview && isPreview(path)) return <Preview />;
  const page = resolve(path, await backend.posts.published());
  const { l, id, slug, post, list, topic, country } = page;
  if (!id) notFound();
  const query = Object.fromEntries(
    Object.entries(await searchParams).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );
  return (
    <PageContent key={`${l}/${id}/${slug}`} l={l} closing={closingFor(id, post, list, topic, country?.id)}>
      <Content page={page} query={query} />
    </PageContent>
  );
}
