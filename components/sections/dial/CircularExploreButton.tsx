import { useId } from "react";
import type { Locale } from "@/content/routes";
import { DialLink } from "../../ui/DialLink";
import { Icon } from "../../ui/Icon";
import type { DialService } from "./types";

const r = 44;
const ring = `M60 ${60 - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}`;
const repeats = 3;

export function CircularExploreButton({ l, service, label }: { l: Locale; service: DialService; label: string }) {
  const id = useId();
  return (
    <DialLink
      l={l}
      href={service.href}
      intent={service.intent}
      className="dial-explore"
      aria-label={`${label}: ${service.title}`}
    >
      <svg className="dial-ring" viewBox="0 0 120 120" aria-hidden="true">
        <path id={id} d={ring} fill="none" />
        {/* Each word is its own run, so Arabic keeps its shaping. */}
        {Array.from({ length: repeats }, (_, i) => (
          <text key={i} textAnchor="middle" direction={l === "ar" ? "rtl" : "ltr"}>
            <textPath href={`#${id}`} startOffset={`${((i + 0.5) / repeats) * 100}%`}>
              {label}
            </textPath>
          </text>
        ))}
      </svg>
      <span className="dial-core" aria-hidden="true">
        <Icon name="arrow" size={20} />
      </span>
    </DialLink>
  );
}
