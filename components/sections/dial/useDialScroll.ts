"use client";

import { useEffect, useMemo, type RefObject } from "react";
import { clamp } from "@/lib/dial";
import { jumpTo } from "@/lib/scroll";

export type DialScroll = {
  /** Whether page scrolling currently drives the dial. */
  pinned: () => boolean;
  /** The item that matches the current scroll position. */
  read: () => number;
  /** Scrolls the page to an item and returns that item, kept in range. */
  go: (i: number) => number;
};

function createScroll(root: RefObject<HTMLElement | null>, count: number): DialScroll {
  const measure = () => {
    const el = root.current,
      track = el?.parentElement;
    if (!el || !track || count < 2) return null;
    const runway = track.offsetHeight - el.offsetHeight;
    return runway > 1 ? { top: track.getBoundingClientRect().top, runway } : null;
  };
  return {
    pinned: () => !!measure(),
    read: () => {
      const m = measure();
      return m ? Math.round(clamp(-m.top / m.runway) * (count - 1)) : 0;
    },
    go: (i: number) => {
      const m = measure();
      const target = clamp(i, 0, count - 1);
      if (m) jumpTo(Math.round(window.scrollY + m.top + (m.runway * target) / (count - 1)));
      return target;
    },
  };
}

/** Maps the scroll runway of the sticky dial onto its items. */
export function useDialScroll(
  root: RefObject<HTMLElement | null>,
  count: number,
  onScroll: (i: number | null) => void,
) {
  const scroll = useMemo(() => createScroll(root, count), [root, count]);
  useEffect(() => {
    const sync = () => onScroll(scroll.pinned() ? scroll.read() : null);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    const observer = new ResizeObserver(sync);
    if (root.current?.parentElement) observer.observe(root.current.parentElement);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      observer.disconnect();
    };
  }, [root, scroll, onScroll]);
  return scroll;
}
