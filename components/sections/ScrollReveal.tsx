"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { duration, easing, intent, media } from "@/lib/motion";

/** Wrappers whose children arrive one after another. */
const groups = [
  ".grid-12",
  ".copy",
  ".stack",
  ".about-intro",
  ".inner-head-side",
  ".invite-actions",
  ".actions",
  ".faq-list",
  ".faq",
  ".destination-list",
  ".featured-link",
  ".process-panel",
  ".process-step",
  ".process-copy",
  ".tasks-list",
  ".sitemap-column",
  ".sitemap-group",
  ".foot-grid",
  ".foot-utility",
  ".foot-main",
  ".foot-top",
  ".foot-columns",
  ".foot-columns > div",
  ".signature",
  "ul:not(.chips)",
  "ol",
].join(",");
/** Panels that arrive whole, with their content following inside. */
const panels = ".invite, .closing, .decision-panel, .prep, .foot-card, .faq-more";
const inside =
  ".closing-copy > *, .closing > .actions > *, .closing-media, .invite > .copy > *, .invite-actions > *, .decision-panel > *, .foot-card > *, .faq-more > *";
/** These own their motion. */
const skip =
  ".home-hero-track, .page-hero, .dial-track, .story-track, .setup-track, .not-found, .destination-preview, .sr-only, [hidden], script, style, template";
const photos =
  ".photo, .article-image, .process-photo, .closing-media, .foot-places > span, .tiles > li, .article-grid > li, .prep-list > li, .contact-ways > li";

const controls =
  "a, button, input, select, textarea, label, summary, [role=radio], [role=checkbox], [role=combobox], [tabindex]";
const ease = `cubic-bezier(${easing.menu.join(",")})`;
type Item = { el: HTMLElement; hold: Animation };

const interactive = (el: Element) => el.matches(controls) || !!el.querySelector(controls);

/** The parts of an element that can travel while every control keeps its place. */
function movers(el: Element, out: Element[] = []): Element[] {
  if (el.matches(".process-stage, .submenu-anchor, [hidden], [aria-hidden=true]:is(input, select)")) return out;
  if (el.matches(controls)) {
    for (const child of el.children) if (!child.matches(controls) && !child.querySelector(controls)) out.push(child);
  } else if (!el.querySelector(controls)) out.push(el);
  else for (const child of el.children) movers(child, out);
  return out;
}

function collect(parent: Element, out: HTMLElement[]) {
  for (const el of parent.children) {
    if (!(el instanceof HTMLElement) || el.matches(skip)) continue;
    const style = getComputedStyle(el);
    if (style.display === "none") continue;
    if (style.display === "contents" || (el.matches(groups) && !el.matches(panels) && el.childElementCount))
      collect(el, out);
    else out.push(el);
  }
}

function attach() {
  const main = document.getElementById("main");
  if (!main) return () => {};
  const targets: HTMLElement[] = [];
  for (const section of main.children) {
    if (!(section instanceof HTMLElement) || section.matches(skip)) continue;
    if (section.matches(panels)) targets.push(section);
    else collect(section, targets);
  }
  const foot = document.querySelector("footer.foot");
  if (foot) collect(foot, targets);

  const small = innerWidth < 768;
  const rtl = document.documentElement.dir === "rtl";
  const rise = small ? 20 : 32;
  let waiting: Item[] = [];
  const running = new Map<Animation, HTMLElement>();
  let frame = 0,
    next = 0;

  // Only content still below the fold waits, so nothing already painted flickers.
  for (const el of targets) {
    const box = el.getBoundingClientRect();
    if (!box.height || box.top < innerHeight) continue;
    const hold = el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: "both" });
    waiting.push({ el, hold });
  }

  const play = (
    el: Element,
    from: Keyframe,
    delay: number,
    length: number = duration.cascade,
    owner = el as HTMLElement,
  ) => {
    const a = el.animate([{ ...from, offset: 0 }], { duration: length, delay, easing: ease, fill: "backwards" });
    running.set(a, owner);
    // Firefox steadies the page by an element on screen. One that is still moving would drag the page along.
    const box = (el as HTMLElement).style;
    if (from.translate) box.overflowAnchor = "none";
    a.onfinish = a.oncancel = () => {
      running.delete(a);
      box.removeProperty("overflow-anchor");
    };
  };

  const enter = (el: Element, delay: number, by: number, owner: HTMLElement) => {
    const translate = `0 ${by}px`;
    if (!interactive(el) && !el.matches(".process-stage"))
      return play(el, { opacity: 0, translate }, delay, duration.cascade, owner);
    play(el, { opacity: 0 }, delay, duration.cascade, owner);
    for (const part of movers(el)) {
      const tight = part.parentElement?.matches(".action, .text-link, button, label");
      play(part, { translate: tight ? `0 ${Math.min(by, 12)}px` : translate }, delay, duration.cascade, owner);
    }
  };

  const reveal = ({ el, hold }: Item, delay: number) => {
    hold.cancel();
    if (el.matches(panels)) {
      play(el, { opacity: 0 }, delay);
      [...el.querySelectorAll(inside)].forEach((child, i) =>
        enter(child, delay + Math.min(intent.cascadeCap, 120 + i * intent.cascadeStagger * 0.8), rise * 0.75, el),
      );
    } else enter(el, delay, el.matches("h2") ? rise * 1.25 : rise, el);
    if (el.matches(photos)) {
      const img = el.querySelector("img");
      if (img) play(img, { scale: "1.12" }, delay, duration.cascadeMedia, el);
    }
  };

  const check = () => {
    frame = 0;
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const line = end ? Infinity : innerHeight * 0.92;
    const due: { item: Item; top: number; start: number }[] = [];
    waiting = waiting.filter((item) => {
      if (!item.el.isConnected) {
        item.hold.cancel();
        return false;
      }
      const box = item.el.getBoundingClientRect();
      const { top } = box;
      if (top > line) return true;
      // Jumped past: show it without ceremony.
      if (box.bottom < 0 || !box.height) {
        item.hold.cancel();
        return false;
      }
      due.push({ item, top, start: rtl ? -box.right : box.left });
      return false;
    });
    if (!due.length) return;
    due.sort((a, b) => (Math.abs(a.top - b.top) > 24 ? a.top - b.top : a.start - b.start));
    const now = performance.now();
    const step = Math.min(intent.cascadeStagger, intent.cascadeCap / due.length);
    let at = Math.max(now, next);
    for (const { item } of due) {
      reveal(item, Math.min(at - now, intent.cascadeCap));
      at = Math.min(at + step, now + intent.cascadeCap);
    }
    next = at;
  };
  const schedule = () => {
    if (!frame && waiting.length) frame = requestAnimationFrame(check);
  };

  // Keyboard focus never lands on something still hidden.
  const focus = (e: FocusEvent) => {
    const target = e.target as Element;
    if (!target.matches?.(":focus-visible")) return;
    waiting = waiting.filter((item) => {
      if (!item.el.contains(target)) return true;
      item.hold.cancel();
      return false;
    });
    for (const [a, owner] of running) if (owner.contains(target)) a.cancel();
  };
  const clear = () => {
    waiting.forEach((item) => item.hold.cancel());
    waiting = [];
    for (const a of [...running.keys()]) a.cancel();
    running.clear();
  };

  const observer = new ResizeObserver(schedule);
  observer.observe(document.body);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("beforeprint", clear);
  document.addEventListener("focusin", focus);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("beforeprint", clear);
    document.removeEventListener("focusin", focus);
    clear();
  };
}

/** Staggered entrances for text and blocks as they scroll into view. Each plays once per page. */
export function ScrollReveal() {
  const path = usePathname();
  useEffect(() => {
    const query = window.matchMedia(media.motion);
    let stop = query.matches ? attach() : () => {};
    const change = () => {
      stop();
      stop = query.matches ? attach() : () => {};
    };
    query.addEventListener("change", change);
    return () => {
      query.removeEventListener("change", change);
      stop();
    };
  }, [path]);
  return null;
}
