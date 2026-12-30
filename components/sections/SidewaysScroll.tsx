"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { jumpTo } from "@/lib/scroll";
import { media } from "@/lib/motion";

const pinned = `${media.hover} and ${media.motion} and (min-width: 1024px) and (min-height: 640px)`;

/**
 * A row that travels sideways while the page scrolls down.
 * It measures its own content, so any number of items works. When everything fits, nothing is pinned.
 */
export function SidewaysScroll({ head, children }: { head: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null),
    row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const track = root.current!,
      box = stage.current!,
      list = row.current!,
      view = list.parentElement!;
    const query = window.matchMedia(pinned);
    let travel = 0,
      stick = 0;

    const draw = () => {
      if (!travel) return;
      const passed = Math.min(travel, Math.max(0, stick - track.getBoundingClientRect().top));
      const side = document.documentElement.dir === "rtl" ? 1 : -1;
      list.style.transform = `translate3d(${side * passed}px, 0, 0)`;
    };
    const measure = () => {
      const width = track.clientWidth;
      travel = query.matches ? Math.max(0, list.scrollWidth - width) : 0;
      track.toggleAttribute("data-pinned", travel > 0);
      if (!travel) return void list.style.removeProperty("transform");
      view.scrollLeft = 0;
      const height = box.offsetHeight,
        bar = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
      stick = Math.max(bar, (window.innerHeight + bar - height) / 2);
      track.style.setProperty("--stage", `${height}px`);
      track.style.setProperty("--travel", `${travel}px`);
      track.style.setProperty("--stick", `${stick}px`);
      draw();
    };
    // Keyboard focus brings its item into view by moving the page.
    const focus = (event: FocusEvent) => {
      const item = (event.target as HTMLElement).closest("li");
      if (!travel || !item || !(event.target as HTMLElement).matches(":focus-visible")) return;
      const { left, right } = item.getBoundingClientRect(),
        frame = track.getBoundingClientRect();
      if (left >= frame.left && right <= frame.right) return;
      view.scrollLeft = 0;
      const rtl = document.documentElement.dir === "rtl",
        first = list.firstElementChild!.getBoundingClientRect();
      const offset = rtl ? first.right - right : left - first.left;
      jumpTo(frame.top + window.scrollY - stick + Math.min(travel, offset));
    };
    const observer = new ResizeObserver(measure);
    for (const element of [box, list]) observer.observe(element);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", draw, { passive: true });
    query.addEventListener("change", measure);
    list.addEventListener("focusin", focus);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", draw);
      query.removeEventListener("change", measure);
      list.removeEventListener("focusin", focus);
    };
  }, []);
  return (
    <div ref={root} className="sideways">
      <div ref={stage} className="sideways-stage">
        {head}
        <div className="sideways-view">
          <ul ref={row} className="sideways-row">
            {children}
          </ul>
        </div>
      </div>
    </div>
  );
}
