"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { clamp, offset, wrap } from "@/lib/dial";
import { media } from "@/lib/motion";
import { useDialGeometry } from "./useDialGeometry";
import { useDialScroll } from "./useDialScroll";
import { useServiceDialAnimation, type DialMotion } from "./useServiceDialAnimation";

type Drag = {
  id: number;
  x: number;
  y: number;
  from: number;
  at: number;
  last: number;
  time: number;
  speed: number;
  on: boolean;
  sideways: boolean;
  still: boolean;
};

export function useServiceDial(root: RefObject<HTMLElement | null>, count: number) {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const motionRef = useRef<DialMotion | null>(null);
  const held = useRef(false);
  const bound = useRef<boolean | null>(null);
  const geometry = useDialGeometry(root, count, () => motionRef.current?.draw());
  const motion = useServiceDialAnimation(root, count, geometry);

  const onScroll = useCallback(
    (i: number | null) => {
      const on = i !== null;
      if (bound.current !== on) {
        bound.current = on;
        motion.bound(on);
        setPinned(on);
        motion.to(i ?? wrap(Math.round(motion.target), count), 0);
        setActive(wrap(motion.target, count));
        return;
      }
      if (i === null || held.current || i === motion.target) return;
      // Far jumps, such as an anchor or a restored position, land at once.
      motion.to(i, Math.abs(i - motion.progress) > 3 ? 0 : 0.85);
      setActive(i);
      motion.follow(i);
    },
    [motion, count],
  );
  const scroll = useDialScroll(root, count, onScroll);

  const turn = useCallback(
    (target: number, pace?: number) => {
      const to = scroll.pinned() ? scroll.go(target) : target;
      motion.to(to, pace);
      setActive(wrap(to, count));
      return wrap(to, count);
    },
    [motion, scroll, count],
  );
  const step = useCallback(
    (by: number) => {
      turn(Math.round(motion.target) + by);
    },
    [motion, turn],
  );
  const select = useCallback(
    (i: number) => {
      const from = Math.round(motion.target);
      turn(scroll.pinned() ? i : from + Math.round(offset(i, from, count)));
    },
    [motion, scroll, turn, count],
  );

  useEffect(() => {
    motionRef.current = motion;
    motion.draw();
    const el = root.current!;
    const panel = el.querySelector<HTMLElement>(".dial-panel")!;

    // Offscreen: finish any turn and pause the orbiting label.
    const seen = new IntersectionObserver(([entry]) => {
      el.toggleAttribute("data-visible", entry.isIntersecting);
      if (!entry.isIntersecting && motion.moving) motion.to(motion.target, 0);
    });
    seen.observe(el);

    // Dragging. Mice drag vertically; touch drags sideways so the page keeps scrolling.
    let drag: Drag | null = null;
    let swallow = false;
    const unit = () => (drag?.sideways ? 90 : (geometry.current?.spacing ?? 90));
    const along = (e: PointerEvent) => (drag!.sideways ? e.clientX * (geometry.current?.side ?? 1) : e.clientY);
    const limit = (n: number) => (bound.current ? clamp(n, 0, count - 1) : n);
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest(".dial-controls")) return;
      swallow = false;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        from: motion.progress,
        at: motion.progress,
        last: 0,
        time: e.timeStamp,
        speed: 0,
        on: false,
        sideways: e.pointerType === "touch",
        still: window.matchMedia(media.reduced).matches,
      };
      drag.last = along(e);
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const origin = drag.sideways ? drag.x * (geometry.current?.side ?? 1) : drag.y;
      const now = along(e);
      if (!drag.on) {
        if (Math.abs(now - origin) < 6) return;
        drag.on = held.current = true;
        drag.from = motion.progress;
        panel.setPointerCapture(e.pointerId);
        panel.dataset.dragging = "true";
      }
      const dt = Math.max(1, e.timeStamp - drag.time);
      drag.speed = 0.7 * ((now - drag.last) / dt) + 0.3 * drag.speed;
      drag.last = now;
      drag.time = e.timeStamp;
      drag.at = limit(drag.from - (now - origin) / unit());
      // Reduced motion changes the selection once, on release.
      if (!drag.still) motion.hold(drag.at);
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.on) {
        swallow = true;
        setTimeout(() => {
          swallow = false;
        });
        delete panel.dataset.dragging;
        held.current = false;
        const fling = e.timeStamp - drag.time > 100 ? 0 : clamp((-drag.speed * 220) / unit(), -2, 2);
        let target = Math.round(drag.at + fling);
        const moved = drag.at - drag.from;
        if (drag.sideways && target === Math.round(drag.from) && Math.abs(moved) > 0.3) target += Math.sign(moved);
        turn(target, clamp(Math.abs(target - motion.progress) * 0.7, 0.45, 0.9));
      }
      drag = null;
    };
    const click = (e: MouseEvent) => {
      if (swallow) {
        e.preventDefault();
        e.stopPropagation();
        swallow = false;
      }
    };

    panel.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    panel.addEventListener("click", click, true);
    return () => {
      seen.disconnect();
      held.current = false;
      panel.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      panel.removeEventListener("click", click, true);
    };
  }, [root, motion, geometry, turn, count]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!by) return;
    const target = Math.round(motion.target) + by;
    // Past either end the arrow keys scroll the page again.
    if (scroll.pinned() && (target < 0 || target >= count)) return;
    e.preventDefault();
    const i = turn(target);
    motion.follow(i);
  };

  return { active, pinned, step, select, onKeyDown };
}
