"use client";

import { useMemo, type RefObject } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { clamp, dialPoint, offset, type DialGeometry } from "@/lib/dial";
import { ease, media, seconds } from "@/lib/motion";

gsap.registerPlugin(useGSAP);

const twist = 100;
const zoom = 0.07;

export type DialMotion = {
  readonly progress: number;
  readonly target: number;
  readonly moving: boolean;
  /** Turns the dial to an unwrapped position. */
  to: (target: number, pace?: number) => void;
  /** Places the dial directly, for dragging. */
  hold: (progress: number) => void;
  draw: () => void;
  stop: () => void;
  /** A bounded dial stops at its ends instead of looping. */
  bound: (on: boolean) => void;
  /** Carries keyboard focus to another item when an item holds it. */
  follow: (i: number) => void;
};

function collect(el: HTMLElement) {
  const layers = (scope: string) =>
    [...el.querySelectorAll<HTMLElement>(`${scope} > .dial-layer`)].map((layer) => ({
      layer,
      image: layer.querySelector("img")!,
    }));
  return {
    disc: el.querySelector<HTMLElement>(".dial-disc")!,
    base: layers(".dial-media"),
    spun: layers(".dial-disc"),
    items: [...el.querySelectorAll<HTMLElement>(".dial-item")].map((row) => ({
      row,
      title: row.querySelector<HTMLElement>(".dial-title")!,
      note: row.querySelector<HTMLElement>(".dial-note")!,
    })),
  };
}

type Safe = <T extends (...args: never[]) => void>(fn: T) => T;

function createMotion(
  root: RefObject<HTMLElement | null>,
  count: number,
  geometry: RefObject<DialGeometry | null>,
  safe: Safe,
): DialMotion {
  const s = { progress: 0, target: 0 };
  let bounded = false;
  let tween: gsap.core.Tween | null = null;
  let nodes: ReturnType<typeof collect> | null = null;

  const draw = () => {
    const g = geometry.current,
      el = root.current;
    if (!g || !el) return;
    const n = (nodes ??= collect(el));
    const turning = Math.abs(s.progress - Math.round(s.progress)) > 0.0005;
    n.disc.style.visibility = turning ? "visible" : "hidden";
    for (let i = 0; i < count; i++) {
      const d = bounded ? i - s.progress : offset(i, s.progress, count);
      const p = dialPoint(g, d);
      const item = n.items[i];
      item.row.style.visibility = p.shown ? "visible" : "hidden";
      if (p.shown) {
        item.row.style.transform = g.centered
          ? `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) translate(-50%, -50%)`
          : `translate3d(${(p.x * g.side).toFixed(2)}px, ${p.y.toFixed(2)}px, 0) translateY(-50%)`;
        item.row.style.setProperty("--dial-fade", p.opacity.toFixed(3));
        item.row.style.setProperty("--near", p.near.toFixed(3));
        item.title.style.transform = `scale(${p.scale.toFixed(4)})`;
        item.note.style.opacity = (p.near * p.near).toFixed(3);
        item.note.style.transform = `translateY(${((1 - p.near) * -6).toFixed(2)}px)`;
      }
      const visible = Math.abs(d) < 1;
      const slide = g.stacked ? `translate3d(${d * g.side * 100}%, 0, 0)` : `translate3d(0, ${d * 100}%, 0)`;
      const scale = `scale(${1 + zoom * clamp(Math.abs(d))})`;
      const base = n.base[i];
      base.layer.style.visibility = visible ? "visible" : "hidden";
      if (visible) {
        base.layer.style.transform = slide;
        base.image.style.transform = scale;
      }
      const spun = n.spun[i];
      spun.layer.style.visibility = turning && visible ? "visible" : "hidden";
      if (turning && visible) {
        spun.layer.style.transform = `${slide} rotate(${-d * twist * g.side}deg)`;
        spun.image.style.transform = scale;
      }
    }
  };
  const stop = () => {
    tween?.kill();
    tween = null;
  };
  const to = safe((target: number, pace = 1) => {
    const interrupted = !!tween;
    stop();
    s.target = target;
    const distance = Math.abs(target - s.progress);
    if (!pace || distance < 0.0005 || window.matchMedia(media.reduced).matches) {
      s.progress = target;
      draw();
      return;
    }
    const stretch = distance > 1 ? Math.min(1.5, 1 + (distance - 1) * 0.12) : 1;
    tween = gsap.to(s, {
      progress: target,
      duration: seconds("dial") * stretch * pace * (interrupted ? 0.8 : 1),
      // A turn already under way keeps its speed instead of easing in again.
      ease: interrupted || pace < 1 ? "power3.out" : ease.dial,
      onUpdate: draw,
      onComplete: () => {
        tween = null;
        draw();
      },
    });
  });
  return {
    get progress() {
      return s.progress;
    },
    get target() {
      return s.target;
    },
    get moving() {
      return !!tween;
    },
    to,
    draw,
    stop,
    bound: (on: boolean) => {
      bounded = on;
    },
    follow: (i: number) => {
      const focused = document.activeElement;
      if (!nodes || !focused?.matches(".dial-item") || !root.current?.contains(focused)) return;
      const next = nodes.items[i].row;
      next.style.visibility = "visible";
      next.focus({ preventScroll: true });
    },
    hold: (progress: number) => {
      stop();
      s.progress = progress;
      draw();
    },
  };
}

/** One shared progress value drives titles and photographs. */
export function useServiceDialAnimation(
  root: RefObject<HTMLElement | null>,
  count: number,
  geometry: RefObject<DialGeometry | null>,
): DialMotion {
  const { contextSafe } = useGSAP({ scope: root });
  const motion = useMemo(
    () => createMotion(root, count, geometry, contextSafe as Safe),
    [root, count, geometry, contextSafe],
  );
  useGSAP(() => () => motion.stop(), { scope: root, dependencies: [motion] });
  return motion;
}
