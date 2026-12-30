"use client";

import { useLayoutEffect, useRef } from "react";
import { media } from "@/lib/motion";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
// Gentle ease in and out that still responds to the first scroll.
const soften = (t: number) => 0.35 * t + 0.65 * t * t * (3 - 2 * t);

/** Opens the hero photograph to the full viewport as the page scrolls. */
export function HeroExpand() {
  const marker = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const hero = marker.current?.closest<HTMLElement>(".home-hero");
    const track = hero?.parentElement;
    const frame = hero?.querySelector<HTMLElement>(".home-hero-media");
    const stage = frame?.querySelector<HTMLElement>(".home-hero-stage");
    const image = stage?.querySelector("img");
    if (!hero || !track || !frame || !stage || !image) return;
    const query = window.matchMedia(media.motion);
    let g = { bar: 0, inset: 0, width: 0, height: 0, view: 0, radius: 0, stick: 0, runway: 0, below: 0, distance: 1 };
    let last = -1;

    const reset = () => {
      delete track.dataset.expand;
      hero.style.removeProperty("--stick");
      for (const p of ["bottom", "clip-path"]) frame.style.removeProperty(p);
      stage.style.removeProperty("bottom");
      image.style.removeProperty("transform");
      last = -1;
    };

    const draw = () => {
      if (!track.dataset.expand) return;
      const { bar, inset, width, height, view, radius, stick, runway, below, distance } = g;
      const scrolled = Math.min(
        Math.max(0, bar - track.getBoundingClientRect().top),
        Math.max(distance, bar - stick + runway),
      );
      if (scrolled === last) return;
      last = scrolled;
      const p = soften(clamp(scrolled / distance));
      // Where the section sits in the viewport, frozen once it is released.
      const at = runway > 0 ? Math.max(stick, bar - scrolled) : bar - scrolled;
      const top = Math.max(0, at * (1 - p));
      const bottom = at + height + Math.max(0, view - (runway > 0 ? at : bar) - height) * p;
      const side = inset * (1 - p);
      const clipTop = Math.max(0, top - at + bar);
      const clipBottom = Math.max(0, at + height + below - bottom);
      frame.style.clipPath = `inset(${clipTop}px ${side}px ${clipBottom}px ${side}px round ${radius * (1 - p)}px)`;
      // Grow the photograph with the frame, starting from its resting crop.
      const left = side - inset,
        up = clipTop - bar;
      const w = width - 2 * left,
        h = height - up + below - clipBottom;
      const scale = Math.max(1, w / width, h / height);
      const x = left + (w - width * scale) / 2,
        y = up + (h - height * scale) / 2;
      image.style.transform = scale > 1 ? `translate(${x}px, ${y}px) scale(${scale})` : "";
    };

    const measure = () => {
      if (!query.matches) return reset();
      const style = getComputedStyle(hero);
      const bar = track.getBoundingClientRect().top + window.scrollY;
      const inset = parseFloat(style.marginLeft);
      const radius = parseFloat(style.borderTopLeftRadius);
      const { width, height } = hero.getBoundingClientRect();
      const view = parseFloat(getComputedStyle(track, "::before").height) || window.innerHeight;
      const runway = parseFloat(getComputedStyle(track, "::after").height) || 0;
      const stick = runway > 0 ? Math.min(bar, view - height) : bar;
      const below = Math.max(view * 0.3, view - (stick + height));
      const distance = runway > 0 ? bar - stick + runway * 0.75 : view * 0.3;
      g = { bar, inset, width, height, view, radius, stick, runway, below, distance };
      track.dataset.expand = "true";
      // Read only by the sticky rule, so a motion change cannot offset the static hero.
      if (runway > 0) hero.style.setProperty("--stick", `${stick}px`);
      else hero.style.removeProperty("--stick");
      frame.style.bottom = below > view * 0.3 ? `${-below}px` : "";
      stage.style.bottom = below > view * 0.3 ? `${below}px` : "";
      last = -1;
      draw();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    measure();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", measure);
    query.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", measure);
      query.removeEventListener("change", measure);
      reset();
    };
  }, []);
  return <span ref={marker} hidden />;
}
