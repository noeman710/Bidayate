import { Fragment, type ReactNode } from "react";
import { countryPhoto, directoryFor } from "@/content/destinations";
import { pageSections, type LinkSpec, type SectionSpec } from "@/content/page-sections";
import { isHidden, pageTitle } from "@/content/registry";
import { href, routeId, topicIds, type Locale } from "@/content/routes";
import type { Post } from "@/lib/backend/types";
import { questions, text } from "@/messages/site";
import { Consult } from "../ui/Actions";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Button } from "../ui/Button";
import { AboutStory } from "./AboutStory";
import { BlogPreviewSection, GuidesSection } from "./blog/BlogPreviewSection";
import { BusinessSection } from "./BusinessSection";
import { DestinationsSection } from "./destinations/DestinationsSection";
import { ServiceDialSection } from "./dial/ServiceDialSection";
import { FaqSection } from "./FaqSection";
import { HomeHero } from "./hero/HomeHero";
import { HomeServices } from "./HomeServices";
import { Chips, ContactSection, Invite, tileFor, TileSection } from "./inner/Sections";
import { PageHero } from "./PageHero";
import { HowItWorksSection } from "./process/HowItWorksSection";

type Context = { l: Locale; id: number; posts: Post[] };
type Renderers = {
  [Type in SectionSpec["type"]]: (spec: Extract<SectionSpec, { type: Type }>, context: Context) => ReactNode;
};

const target = (l: Locale, { route, slug, label }: LinkSpec) => ({
  href: href(l, route, slug),
  name: label ? text(l, label) : pageTitle(l, route === routeId.blogTopic && slug ? topicIds[slug] : route),
});
const LinkButton = ({ l, to }: { l: Locale; to: LinkSpec }) => {
  const { href, name } = target(l, to);
  return (
    <Button href={href} showArrow>
      {name}
    </Button>
  );
};

/** The component behind every section type in content/page-sections.ts. */
const renderers: Renderers = {
  homeHero: (_, { l }) => <HomeHero l={l} />,
  hero: ({ heading, lead, consult, button, link }, { l, id }) => (
    <PageHero l={l} id={id} heading={text(l, heading)} lead={text(l, lead)}>
      <div className="actions">
        {consult && <Consult l={l} intent={consult} showArrow />}
        {button && <LinkButton l={l} to={button} />}
        <AnimatedTextLink className="jump" variant="emphasis" href={href(l, link)}>
          {pageTitle(l, link)}
        </AnimatedTextLink>
      </div>
    </PageHero>
  ),
  services: ({ own }, { l }) => <HomeServices l={l} own={own} />,
  destinations: ({ index }, { l }) => <DestinationsSection l={l} index={index} />,
  countryTiles: ({ heading }, { l }) => (
    <TileSection
      l={l}
      heading={text(l, heading)}
      items={directoryFor(l).map(({ id, name, href }) => ({ href, name, image: countryPhoto(id) }))}
    />
  ),
  pageTiles: ({ heading, routes }, { l }) => (
    <TileSection l={l} tall heading={text(l, heading)} items={routes.map((route) => tileFor(l, route))} />
  ),
  process: (_, { l }) => <HowItWorksSection l={l} />,
  business: (_, { l }) => <BusinessSection l={l} />,
  about: ({ own }, { l }) => (
    <AboutStory l={l} own={own && { ...own, heading: text(l, own.heading), lead: text(l, own.lead) }} />
  ),
  serviceDial: (_, { l }) => <ServiceDialSection l={l} />,
  guides: (_, { l }) => <GuidesSection l={l} />,
  blog: (_, { l, posts }) => <BlogPreviewSection l={l} posts={posts.filter((post) => !isHidden(post.service))} />,
  contact: (_, { l }) => <ContactSection l={l} />,
  invite: ({ heading, lead, consult, button, chips }, { l }) => (
    <Invite heading={text(l, heading)} lead={text(l, lead)}>
      {consult && <Consult l={l} label={consult} showArrow />}
      {button && <LinkButton l={l} to={button} />}
      <Chips items={chips.map((chip) => target(l, chip))} />
    </Invite>
  ),
  faq: ({ keys, first }, { l }) => (
    <FaqSection l={l} keys={keys ? [...keys] : questions.slice(0, first).map(([key]) => key)} />
  ),
};

/** Renders the sections configured for a page. */
export function PageSections(context: Context) {
  return pageSections[context.id]?.map((spec, i) => (
    <Fragment key={`${spec.type}-${i}`}>
      {(renderers[spec.type] as (spec: SectionSpec, context: Context) => ReactNode)(spec, context)}
    </Fragment>
  ));
}
