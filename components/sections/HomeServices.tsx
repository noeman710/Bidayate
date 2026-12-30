"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { dialEntries, dialHref } from "@/content/dial";
import { href, type Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { SectionWrapper } from "../layout/Grid";
import { Consult, TileLink } from "../ui/Actions";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";

export function HomeServices({ l }: { l: Locale }) {
  const unsure = dialEntries.find(entry => entry.serviceCategory === "unsure");
  const entries = dialEntries.filter(entry => entry !== unsure);
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [slide, setSlide] = useState(0);
  function move(by: number) {
    list.current?.children[slide + by]?.scrollIntoView({ inline: "start", block: "nearest" });
  }
  return (
    <SectionWrapper className="home-services" aria-labelledby="home-services-title">
      <div className="home-services-head">
        <h2 id="home-services-title">{text(l, "dialLabel")}</h2>
        <AnimatedTextLink className="jump" variant="emphasis" href={href(l, 2)}>
          {text(l, "menuAllServices")}
        </AnimatedTextLink>
      </div>
      <ul className="service-gallery" ref={list} onScroll={event => {
        const { scrollLeft, scrollWidth, clientWidth } = event.currentTarget;
        if (scrollWidth > clientWidth) setSlide(Math.round(Math.abs(scrollLeft) / (scrollWidth - clientWidth) * (entries.length - 1)));
      }}>
        {entries.map((entry, index) => (
          <li key={entry.id} data-expanded={active === index}
            onPointerEnter={event => { if (event.pointerType === "mouse") setActive(index); }}
            onFocus={() => setActive(index)}>
            <TileLink l={l} href={dialHref(l, entry)} intent={entry.intent} className="service-photo" data-service={entry.id}>
              <Image src={entry.image.src} alt="" fill sizes="(max-width: 899px) 85vw, 52vw"
                style={{ objectPosition: entry.id === "travel" ? "50% 12%" : entry.image.focus }} />
              <span className="service-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span className="service-spine" aria-hidden="true">{text(l, entry.translationKey)}</span>
              <span className="service-photo-arrow"><Icon name="arrow" size={22} /></span>
              <div className="service-photo-copy">
                <h3>{text(l, entry.translationKey)}</h3>
                <p>{text(l, entry.descriptionKey)}</p>
              </div>
            </TileLink>
          </li>
        ))}
      </ul>
      <div className="service-slider-controls">
        <IconButton icon="arrow" label={text(l, "dialPrevious")} disabled={slide === 0} onClick={() => move(-1)} />
        <span dir="ltr">{slide + 1} / {entries.length}</span>
        <IconButton icon="arrow" label={text(l, "dialNext")} disabled={slide === entries.length - 1} onClick={() => move(1)} />
      </div>
      {unsure && (
        <div className="service-help">
          <div>
            <h3>{text(l, unsure.translationKey)}</h3>
            <p>{text(l, unsure.descriptionKey)}</p>
          </div>
          <Consult l={l} intent={unsure.intent} showArrow />
        </div>
      )}
    </SectionWrapper>
  );
}
