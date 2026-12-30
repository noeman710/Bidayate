"use client";

import { useRef } from "react";
import { ResponsiveGrid } from "../../layout/Grid";
import type { Locale } from "@/content/routes";
import { CircularExploreButton } from "./CircularExploreButton";
import { ServiceDialControls } from "./ServiceDialControls";
import { ServiceDialMedia } from "./ServiceDialMedia";
import { ServiceDialNavigation } from "./ServiceDialNavigation";
import type { DialService } from "./types";
import { useServiceDial } from "./useServiceDial";

type Labels = { dial: string; previous: string; next: string; explore: string };

export function ServiceDial({ l, services, labels }: { l: Locale; services: DialService[]; labels: Labels }) {
  const root = useRef<HTMLDivElement>(null);
  const { active, pinned, step, select, onKeyDown } = useServiceDial(root, services.length);
  const current = services[active];
  return (
    <ResponsiveGrid ref={root} className="service-dial" onKeyDown={onKeyDown}>
      <ServiceDialMedia services={services} active={active} />
      <div className="dial-panel">
        <ServiceDialNavigation l={l} services={services} active={active} label={labels.dial} onSelect={select} />
        <ServiceDialControls
          previous={labels.previous}
          next={labels.next}
          onStep={step}
          first={pinned && active === 0}
          last={pinned && active === services.length - 1}
        />
      </div>
      <CircularExploreButton l={l} service={current} label={labels.explore} />
      <p className="sr-only" aria-live="polite">
        {current.title}, {current.description}
      </p>
    </ResponsiveGrid>
  );
}
