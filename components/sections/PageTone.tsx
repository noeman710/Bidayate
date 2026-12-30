"use client";

import { useEffect, useRef } from "react";
import { media, tone } from "@/lib/motion";

/** Turns the whole page navy while the section around it fills the screen. */
export function PageTone() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const section = marker.current?.closest("section");
    if (!section) return;
    const { body } = document;
    const query = window.matchMedia(media.motion);
    const update = () => {
      if (!query.matches) return void delete body.dataset.tone;
      const { top, bottom } = section.getBoundingClientRect();
      const inside = top < innerHeight * tone.enter && bottom > innerHeight * tone.leave;
      // Neighbouring sections fade while the page is navy, unless someone is using them from the keyboard.
      const elsewhere = document.querySelector("main :focus-visible");
      const busy =
        !!elsewhere &&
        !section.contains(elsewhere) &&
        elsewhere.getBoundingClientRect().bottom > 0 &&
        elsewhere.getBoundingClientRect().top < innerHeight;
      const next = inside && !busy ? "dark" : "light";
      if (body.dataset.tone !== next) body.dataset.tone = next;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    query.addEventListener("change", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      query.removeEventListener("change", update);
      delete body.dataset.tone;
    };
  }, []);
  return <span ref={marker} hidden />;
}
