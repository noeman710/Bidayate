import { Fragment, type CSSProperties, type ReactNode } from "react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { href, translate, type Locale } from "@/content/routes";
import { heroBackground as background, heroCards, type HeroCard, type HeroCopy } from "@/content/hero";
import { text } from "@/messages/site";
import { Consult } from "@/components/ui/Actions";
import { PageContainer, ResponsiveGrid } from "@/components/layout/Grid";
import { HeroEntrance } from "./HeroEntrance";
import { HeroExpand } from "./HeroExpand";

const read = (l: Locale, copy: HeroCopy) => (typeof copy === "string" ? text(l, copy) : translate(l, copy));

export function HomeHero({ l }: { l: Locale }) {
  return (
    <div className="home-hero-track">
      <section className="home-hero">
        <HeroBackground l={l} />
        <PageContainer className="home-hero-inner">
          <HeroContent l={l} />
          <HeroInformationGrid l={l} cards={heroCards} />
        </PageContainer>
        <HeroEntrance />
        <HeroExpand />
      </section>
    </div>
  );
}

function HeroBackground({ l }: { l: Locale }) {
  const common = { alt: text(l, background.alt), fill: true, fetchPriority: "high", loading: "eager", quality: 85 } as const;
  const { props: { srcSet: mobile } } = getImageProps({ ...common, src: background.mobile.src, sizes: "140vw" });
  const { props } = getImageProps({ ...common, src: background.src, sizes: "(max-width: 1023px) 1400px, 100vw" });
  return (
    <div className="home-hero-media" style={{
      "--focus": background.focus.desktop, "--focus-mobile": background.focus.mobile, "--tint": background.tint,
    } as CSSProperties}>
      <picture className="home-hero-stage">
        <source media="(max-width: 767px)" srcSet={mobile} sizes="140vw" />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- art direction from getImageProps */}
        <img {...props} />
      </picture>
    </div>
  );
}

function HeroContent({ l }: { l: Locale }) {
  const lines = text(l, "hero").split("\n");
  return (
    <ResponsiveGrid className="home-hero-content">
      <div>
        <h1>
          {lines.map((line, i) => <Fragment key={line}>{i > 0 && " "}<span>{line}</span></Fragment>)}
        </h1>
        <p>{text(l, "heroSubtitle")}</p>
        <Consult l={l} inverse showArrow size="large" />
      </div>
    </ResponsiveGrid>
  );
}

function HeroInformationGrid({ l, cards }: { l: Locale; cards: readonly HeroCard[] }) {
  return (
    <ResponsiveGrid className="hero-cards">
      {cards.map(card => <HeroInformationCard key={card.id} l={l} card={card} />)}
    </ResponsiveGrid>
  );
}

function HeroInformationCard({ l, card }: { l: Locale; card: HeroCard }) {
  const photo = (size: number) => card.photo && (
    <span className="hero-card-photo">
      <Image src={`/photos/${card.photo.src}.jpg`} alt="" fill sizes={`${size * 1.5}px`} loading="eager"
        style={{ objectPosition: card.photo.focus }} />
    </span>
  );
  let body: ReactNode;
  if (card.variant === "feature") {
    body = <>
      {photo(128)}
      <span className="hero-card-copy">
        <span className="hero-card-title">{read(l, card.title)}</span>
        <span className="hero-card-text">{read(l, card.body)}</span>
      </span>
    </>;
  } else if (card.variant === "testimonial") {
    body = (
      <figure>
        <blockquote className="hero-card-text">{read(l, card.quote)}</blockquote>
        <figcaption className="hero-card-byline">
          {photo(48)}
          <span><span className="hero-card-title">{read(l, card.author)}</span>
            {card.detail && <span className="hero-card-text">{read(l, card.detail)}</span>}</span>
        </figcaption>
      </figure>
    );
  } else {
    body = <>
      <span className="hero-card-byline">
        {photo(48)}
        <span><span className="hero-card-title">{read(l, card.title)}</span>
          {card.detail && <span className="hero-card-text">{read(l, card.detail)}</span>}</span>
      </span>
      <span className="hero-card-text">{read(l, card.body)}</span>
    </>;
  }
  const attrs = { className: "hero-card", "data-card": card.id, "data-variant": card.variant };
  const route = card.variant === "testimonial" ? undefined : card.route;
  return route
    ? <Link href={href(l, route)} {...attrs}>{body}</Link>
    : <div {...attrs}>{body}</div>;
}
