"use client";

import { useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { ProcessItem } from "@/content/process";
import { seconds } from "@/lib/motion";
import { processAt, processRanges } from "@/lib/process";
import { glideTo } from "@/lib/scroll";
import { ProcessImageTransition } from "./ProcessImageTransition";
import { ProcessProgress } from "./ProcessProgress";
import { ProcessStep } from "./ProcessStep";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Mirrors the media query in styles/process.css. */
const sticky = "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

function attach(panel: HTMLElement, onStep: (i: number) => void) {
  const section = panel.parentElement!;
  const list = section.querySelector<HTMLElement>(".process-steps")!;
  const items = [...list.children] as HTMLElement[];
  const stage = panel.querySelector<HTMLElement>(".process-stage")!;
  const fills = [...panel.querySelectorAll<HTMLElement>(".progress-fill")];
  const header = document.querySelector<HTMLElement>(".site-header");
  const state = { value: 0 };
  let ranges = processRanges(
    items.map((_, i) => i),
    0,
    items.length,
  );
  let lead = 0,
    current = -1,
    heading: object | null = null;

  const paint = () => fills.forEach((fill, i) => fill.style.setProperty("--fill", String(full(state.value - i))));
  const follow = gsap.quickTo(state, "value", {
    duration: seconds("processFill"),
    ease: "power1.out",
    onUpdate: paint,
  });
  const select = (i: number) => {
    if (i !== current) {
      current = i;
      onStep(i);
    }
  };

  const measure = () => {
    if (header) section.style.setProperty("--process-header", `${header.offsetHeight}px`);
    const height = panel.offsetHeight,
      last = items[items.length - 1].offsetHeight;
    const anchor = stage.offsetTop + stage.offsetHeight / 2;
    // Room after the final step lets it come to rest beside the photograph.
    const tail = Math.max(0, Math.round(height - anchor - last / 2));
    list.style.setProperty("--process-tail", `${tail}px`);
    const runway = Math.max(1, list.offsetHeight - height);
    ranges = processRanges(
      items.map((item) => item.offsetTop + item.offsetHeight / 2),
      anchor,
      runway,
    );
    lead = (ranges.bounds[1] - ranges.bounds[0]) * 0.5;
  };
  const top = () => parseFloat(getComputedStyle(panel).top) || 0;

  const sync = (trigger: ScrollTrigger, jump = false) => {
    const { index, progress } = processAt(ranges.bounds, trigger.scroll() - trigger.start, lead);
    if (heading === null) select(index);
    if (jump) {
      follow(progress, progress);
      paint();
    } else follow(progress);
  };

  measure();
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: () => `top ${top()}px`,
    end: () => `bottom ${top() + panel.offsetHeight}px`,
    onRefreshInit: measure,
    onRefresh: (self) => sync(self, true),
    onUpdate: (self) => sync(self),
  });
  // The first segment begins to fill as the section arrives.
  const arrival = ScrollTrigger.create({
    trigger: section,
    start: () => `top ${top() + lead}px`,
    end: () => `top ${top()}px`,
    onUpdate: () => sync(trigger),
  });
  sync(trigger, true);

  let frame = 0;
  const query = window.matchMedia(sticky);
  const size = () => [panel.offsetHeight, list.offsetHeight, header?.offsetHeight].join();
  let seen = size();
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!query.matches || size() === seen) return;
      ScrollTrigger.refresh();
      seen = size();
    });
  });
  [panel, list, ...(header ? [header] : [])].forEach((el) => observer.observe(el));

  return {
    go(i: number) {
      const trip = (heading = {});
      select(i);
      const done = () => {
        if (heading === trip) {
          heading = null;
          sync(trigger);
        }
      };
      glideTo(Math.round(trigger.start + ranges.stops[i]), seconds("processGlide"), done);
    },
    destroy() {
      heading = null;
      observer.disconnect();
      cancelAnimationFrame(frame);
      trigger.kill();
      arrival.kill();
      gsap.killTweensOf(state);
      list.style.removeProperty("--process-tail");
      section.style.removeProperty("--process-header");
      fills.forEach((fill) => fill.style.removeProperty("--fill"));
      onStep(0);
    },
  };
}

type Props = { steps: ProcessItem[]; label: string; intro: ReactNode; action: ReactNode };

/** A share from 0 to 1. Browsers round scroll positions, so the last hundredth counts as full. */
const full = (share: number) => (share > 0.99 ? 1 : Math.max(0, share));

/** Keeps the photograph beside the steps and ties both to the scroll position. */
export function ProcessStickyVisual({ steps, label, intro, action }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useRef<ReturnType<typeof attach> | null>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(sticky, () => {
        controls.current = attach(ref.current!, setActive);
        return () => {
          controls.current?.destroy();
          controls.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <>
      <div ref={ref} className="process-panel">
        {intro}
        <ProcessImageTransition steps={steps} active={active} />
        <ProcessProgress steps={steps} active={active} label={label} onSelect={(i) => controls.current?.go(i)} />
        {action}
      </div>
      <ol className="process-steps" role="list">
        {steps.map((step, i) => (
          <ProcessStep key={step.id} step={step} active={i === active} />
        ))}
      </ol>
    </>
  );
}
