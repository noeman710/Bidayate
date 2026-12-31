"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { whenShown } from "@/lib/page-shown";
import { ease, intent, media, seconds } from "@/lib/motion";

gsap.registerPlugin(useGSAP);

// Once per document. Client navigations, including Back, keep the hero still.
let played = false;

function initialVisit() {
  const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (!entry) return true;
  return entry.type !== "back_forward" && new URL(entry.name).pathname === location.pathname;
}

/** Coordinates the single Home entrance. The CTA and cards are never moved. */
export function HeroEntrance() {
  const marker = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const hero = marker.current?.closest(".home-hero");
    if (!hero || played) return;
    if (!initialVisit() || !window.matchMedia(media.motion).matches) {
      played = true;
      return;
    }
    const mm = gsap.matchMedia();
    mm.add(media.motion, () => {
      if (played) return;
      const clear = { clearProps: "transform" };
      const timeline = gsap.timeline({
        paused: true,
        onComplete: () => {
          played = true;
        },
      });
      timeline.fromTo(
        hero.querySelector(".home-hero-stage"),
        { scale: 1.035 },
        { scale: 1, duration: seconds("hero"), ease: ease.enter, ...clear },
        0,
      );
      timeline.fromTo(
        hero.querySelectorAll(".home-hero-content :is(h1, p)"),
        { y: 6 },
        { y: 0, duration: seconds("expand"), stagger: intent.stagger / 1000, ease: ease.enter, ...clear },
        0,
      );
      const cancel = whenShown(() => timeline.play());
      return () => {
        cancel();
        if (window.matchMedia(media.reduced).matches) played = true;
      };
    });
    return () => {
      mm.revert();
      // Strict Mode remounts synchronously; a real unmount ends the entrance.
      queueMicrotask(() => {
        if (!document.querySelector(".home-hero")) played = true;
      });
    };
  });
  return <span ref={marker} hidden />;
}
