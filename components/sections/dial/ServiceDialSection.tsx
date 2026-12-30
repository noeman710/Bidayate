import type { CSSProperties } from "react";
import { dialEntries, dialHref } from "@/content/dial";
import type { Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { SectionWrapper } from "../../layout/Grid";
import { ServiceDial } from "./ServiceDial";

export function ServiceDialSection({ l }: { l: Locale }) {
  const services = dialEntries.map((e) => ({
    id: e.id,
    title: text(l, e.translationKey),
    description: text(l, e.descriptionKey),
    alt: text(l, e.imageAlt),
    image: e.image,
    href: dialHref(l, e),
    serviceCategory: e.serviceCategory,
    intent: e.intent,
  }));
  const labels = {
    dial: text(l, "dialLabel"),
    previous: text(l, "dialPrevious"),
    next: text(l, "dialNext"),
    explore: text(l, "dialExplore"),
  };
  return (
    <SectionWrapper
      className="dial-track"
      aria-labelledby="dial-title"
      style={{ "--dial-steps": services.length - 1 } as CSSProperties}
    >
      <h2 id="dial-title" className="sr-only">
        {text(l, "dialLabel")}
      </h2>
      <ServiceDial l={l} services={services} labels={labels} />
    </SectionWrapper>
  );
}
