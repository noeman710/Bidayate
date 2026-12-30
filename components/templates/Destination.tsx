import { countryCode, countryPhoto, destinationByRoute, hasLandmark } from "@/content/destinations";
import { pageTitle } from "@/content/registry";
import { groups, href, routeId, type Locale } from "@/content/routes";
import { related } from "@/content/site";
import type { Post } from "@/lib/backend/types";
import { text } from "@/messages/site";
import { BlogPreviewSection } from "../sections/blog/BlogPreviewSection";
import { FaqSection } from "../sections/FaqSection";
import { IndexSection, Related } from "../sections/inner/Sections";
import { PageHero } from "../sections/PageHero";
import { HowItWorksSection } from "../sections/process/HowItWorksSection";
import { Consult } from "../ui/Actions";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Globe } from "../ui/Globe";

/** One destination. Countries listed in `destinations` have their own copy; `country` is any other one and uses the shared copy. */
export function Destination({
  l,
  id,
  posts,
  country,
}: {
  l: Locale;
  id: number;
  posts: Post[];
  country?: { id: string; name: string };
}) {
  const place = destinationByRoute(id);
  const destination = country?.id ?? place?.id;
  if (!destination) return null;
  const services = country ? groups[routeId.visas] : place!.services;
  const articles = country ? [] : place!.articles;
  const intent = { destination };
  // Articles written about this destination come first.
  const guides = posts
    .filter((post) => services.includes(post.service))
    .sort((a, b) => Number(articles.includes(b.slug)) - Number(articles.includes(a.slug)));
  return (
    <>
      <PageHero
        l={l}
        id={id}
        crumb={country?.name}
        media={country && countryPhoto(country.id)}
        heading={country ? text(l, "placeTitle").replace("{country}", country.name) : text(l, place!.heading)}
        lead={text(l, country ? "placeLead" : place!.lead)}
        visual={
          hasLandmark(destination) ? undefined : (
            <div className="hero-globe">
              <Globe to={countryCode(destination)} />
            </div>
          )
        }
      >
        <div className="actions">
          <Consult l={l} intent={intent} showArrow />
          <AnimatedTextLink className="jump" variant="emphasis" href={href(l, routeId.checklists)}>
            {pageTitle(l, routeId.checklists)}
          </AnimatedTextLink>
        </div>
      </PageHero>
      <IndexSection
        l={l}
        heading={text(l, country ? "popular" : place!.servicesHeading)}
        lead={text(l, "spainBody")}
        ids={services}
        destination={destination}
      />
      <HowItWorksSection l={l} intent={intent} />
      <BlogPreviewSection l={l} posts={guides} chosen="blogTitle" about={services} />
      <Related l={l} ids={related[id] ?? []} />
      <FaqSection l={l} keys={["countries", "prepare", "approval", "appointment"]} />
    </>
  );
}
