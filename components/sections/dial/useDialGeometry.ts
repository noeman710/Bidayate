"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { dialFit, dialGeometry, type DialFrame, type DialGeometry } from "@/lib/dial";

const stackedQuery = "(max-width: 767px)";

const most = (all: HTMLElement[], read: (el: HTMLElement) => number) => all.reduce((m, el) => Math.max(m, read(el)), 0);

function watch(el: HTMLElement, panel: HTMLElement, count: number, done: (g: DialGeometry) => void) {
  const query = window.matchMedia(stackedQuery);
  const titles = [...el.querySelectorAll<HTMLElement>(".dial-title")];
  const notes = [...el.querySelectorAll<HTMLElement>(".dial-note")];
  const set = (name: string, px: number) => el.style.setProperty(name, `${px.toFixed(2)}px`);
  const measure = () => {
    const width = panel.clientWidth,
      height = panel.clientHeight;
    if (!width || !height || !titles.length) return;
    const controls = el.querySelector<HTMLElement>(".dial-controls");
    const frame: DialFrame = {
      width,
      height,
      count,
      stacked: query.matches,
      side: getComputedStyle(el).direction === "rtl" ? -1 : 1,
      button: el.querySelector<HTMLElement>(".dial-explore")?.offsetWidth ?? 120,
      controls: controls ? height - controls.offsetTop + 8 : 0,
    };
    el.setAttribute("data-ready", "true");
    el.setAttribute("data-measuring", "true");
    for (const name of ["--dial-fit", "--dial-col", "--dial-note-col"]) el.style.removeProperty(name);
    el.removeAttribute("data-wrapped");
    const size = parseFloat(getComputedStyle(titles[0]).fontSize);
    const fit = dialFit(frame, size, most(titles, (t) => t.offsetWidth) + 1, most(notes, (t) => t.offsetWidth) + 1);
    set("--dial-fit", fit.size);
    set("--dial-col", fit.column);
    set("--dial-note-col", fit.noteColumn);
    el.toggleAttribute("data-wrapped", fit.wrapped);
    el.toggleAttribute("data-centered", fit.centered);
    const g = dialGeometry(frame, {
      size: fit.size,
      centered: fit.centered,
      used: most([...titles, ...notes], (t) => t.offsetWidth),
      tall: most(titles, (t) => t.offsetHeight),
      noteTall: most(notes, (t) => t.offsetHeight),
    });
    el.removeAttribute("data-measuring");
    set("--dial-r", g.radius);
    set("--dial-guide", g.guide);
    set("--dial-cx", g.origin);
    set("--dial-cy", g.center);
    done(g);
  };
  measure();
  let live = true;
  document.fonts.ready.then(() => {
    if (live) measure();
  });
  const observer = new ResizeObserver(measure);
  observer.observe(panel);
  return () => {
    live = false;
    observer.disconnect();
  };
}

/** Measures the panel and its labels and keeps the geometry current without rerendering. */
export function useDialGeometry(
  root: RefObject<HTMLElement | null>,
  count: number,
  onChange: (g: DialGeometry) => void,
) {
  const geometry = useRef<DialGeometry | null>(null);
  const notify = useRef(onChange);
  useLayoutEffect(() => {
    notify.current = onChange;
  });
  useLayoutEffect(() => {
    const el = root.current;
    const panel = el?.querySelector<HTMLElement>(".dial-panel");
    if (!el || !panel) return;
    return watch(el, panel, count, (g) => {
      geometry.current = g;
      notify.current(g);
    });
  }, [root, count]);
  return geometry;
}
