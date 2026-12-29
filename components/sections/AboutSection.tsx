import { href, type Locale } from "@/content/routes";
import { socialProof } from "@/content/site";
import { text } from "@/messages/site";
import { ResponsiveGrid, SectionWrapper } from "../layout/Grid";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Photo } from "./PageHero";

const values = [["valueListen", "valueListenText"], ["valueClear", "valueClearText"], ["valueHonest", "valueHonestText"]] as const;

/** A short introduction, one wide photograph and three principles. */
export function AboutSection({ l }: { l: Locale }) {
  const team = socialProof.team;
  return (
    <SectionWrapper className="about-section" aria-labelledby="about-title">
      <ResponsiveGrid className="about-head">
        <h2 id="about-title">{text(l, "about")}</h2>
        <div className="about-intro">
          <p>{text(l, "office")}</p>
          <AnimatedTextLink className="jump" variant="emphasis" href={href(l, 26)}>{text(l, team.enabled ? team.link : "learnMore")}</AnimatedTextLink>
        </div>
      </ResponsiveGrid>
      <Photo name={team.enabled ? team.photo : "office"} wide />
      <ResponsiveGrid as="ul" className="about-values">
        {values.map(([name, detail]) => <li key={name}><h3>{text(l, name)}</h3><p>{text(l, detail)}</p></li>)}
      </ResponsiveGrid>
    </SectionWrapper>
  );
}
