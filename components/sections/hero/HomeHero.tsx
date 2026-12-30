import { Fragment, type CSSProperties } from "react";
import Image from "next/image";
import { type Locale } from "@/content/routes";
import { heroBackground as background } from "@/content/hero";
import { text } from "@/messages/site";
import { Consult } from "@/components/ui/Actions";
import { PageContainer, ResponsiveGrid } from "@/components/layout/Grid";
import { HeroEntrance } from "./HeroEntrance";
import { HeroExpand } from "./HeroExpand";

export function HomeHero({ l }: { l: Locale }) {
  return (
    <div className="home-hero-track">
      <section className="home-hero">
        <HeroBackground l={l} />
        <PageContainer className="home-hero-inner">
          <HeroContent l={l} />
        </PageContainer>
        <HeroEntrance />
        <HeroExpand />
      </section>
    </div>
  );
}

function HeroBackground({ l }: { l: Locale }) {
  return (
    <div
      className="home-hero-media"
      style={
        {
          "--focus": background.focus.desktop,
          "--focus-mobile": background.focus.mobile,
          "--tint": background.tint,
        } as CSSProperties
      }
    >
      <div className="home-hero-stage">
        <Image
          src={background.src}
          alt={text(l, background.alt)}
          fill
          unoptimized
          fetchPriority="high"
          loading="eager"
        />
      </div>
    </div>
  );
}

function HeroContent({ l }: { l: Locale }) {
  const lines = text(l, "hero").split("\n");
  return (
    <ResponsiveGrid className="home-hero-content">
      <div>
        <h1>
          {lines.map((line, i) => (
            <Fragment key={line}>
              {i > 0 && " "}
              <span>{line}</span>
            </Fragment>
          ))}
        </h1>
        <p>{text(l, "heroSubtitle")}</p>
        <Consult l={l} inverse showArrow size="large" />
      </div>
    </ResponsiveGrid>
  );
}
