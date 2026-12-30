import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import { storyPhotos } from "@/content/about";
import { photoFocus, photoSrc } from "@/content/photos";
import { href, type Locale } from "@/content/routes";
import { socialProof } from "@/content/site";
import { text, type Key } from "@/messages/site";
import { SectionWrapper } from "../layout/Grid";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { AboutValues } from "./AboutValues";

const at = (index: number, count: number) => ({ "--at": index / count }) as CSSProperties;

/** Each word with the share of the text before it and up to its end, so the fill moves at an even pace. */
function fillOrder(copy: string) {
  const words = copy.split(/\s+/),
    total = words.join("").length;
  return words.map((word, i) => {
    const before = words.slice(0, i).join("").length;
    return { word, style: { "--from": before / total, "--to": (before + word.length) / total } as CSSProperties };
  });
}

/** `own` replaces the heading, text and link on the About page. */
type Own = { heading: string; lead: string; to: number; label: Key };

/** The introduction. Its words fill with navy like water, with the scroll while photographs gather around them. */
export function AboutStory({ l, own }: { l: Locale; own?: Own }) {
  const { team } = socialProof;
  return (
    <SectionWrapper className="about-section about-story" aria-labelledby="about-title">
      <div className="story-track">
        <div className="story-stage">
          <div className="story-photos" aria-hidden="true">
            {storyPhotos.map((name, i) => (
              <span key={name} className="story-photo" style={at(i, storyPhotos.length)}>
                <Image
                  src={photoSrc(name)}
                  alt=""
                  fill
                  sizes="(max-width: 767px) 30vw, 20vw"
                  style={{ objectPosition: photoFocus(name) }}
                />
              </span>
            ))}
          </div>
          <div className="story-copy">
            <h2 id="about-title" className="sr-only">
              {own?.heading ?? text(l, "aboutPreview")}
            </h2>
            <p className="story-text">
              {fillOrder(own?.lead ?? text(l, "office")).map(({ word, style }, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span data-word={word} style={style}>
                    {word}
                  </span>
                </Fragment>
              ))}
            </p>
            <AnimatedTextLink className="jump" variant="emphasis" href={href(l, own?.to ?? 26)}>
              {text(l, own?.label ?? (team.enabled ? team.link : "learnMore"))}
            </AnimatedTextLink>
          </div>
        </div>
      </div>
      <AboutValues l={l} />
    </SectionWrapper>
  );
}
