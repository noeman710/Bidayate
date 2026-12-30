import { href, type Locale } from "@/content/routes";
import { socialProof } from "@/content/site";
import type { ReactNode } from "react";
import { text } from "@/messages/site";
import { ResponsiveGrid, SectionWrapper } from "../layout/Grid";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Photo } from "./PageHero";

const values = [["valueListen", "valueListenText"], ["valueClear", "valueClearText"], ["valueOrganize", "valueOrganizeText"], ["valueHonest", "valueHonestText"]] as const;

type Own = { heading: string; lead: string; action: ReactNode };

/** A short introduction, one wide photograph and three principles. `own` replaces the introduction on the About page itself. */
export function AboutSection({ l, own }: { l: Locale; own?: Own }) {
  const team = socialProof.team;
  return (
    <SectionWrapper className="about-section" aria-labelledby="about-title">
      <ResponsiveGrid className="about-head">
        <h2 id="about-title">{own?.heading ?? text(l, "aboutPreview")}</h2>
        <div className="about-intro">
          <p>{own?.lead ?? text(l, "office")}</p>
          {own?.action ?? <AnimatedTextLink className="jump" variant="emphasis" href={href(l, 26)}>{text(l, team.enabled ? team.link : "learnMore")}</AnimatedTextLink>}
        </div>
      </ResponsiveGrid>
      <Photo name={team.enabled ? (own ? "office" : team.photo) : "office"} wide />
      <ResponsiveGrid as="ul" className="about-values">
        {values.map(([name, detail]) => <li key={name}><h3>{text(l, name)}</h3><p>{text(l, detail)}</p></li>)}
      </ResponsiveGrid>
    </SectionWrapper>
  );
}
