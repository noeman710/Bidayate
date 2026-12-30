"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type { Locale } from "@/content/routes";
import { bezier, easing, seconds } from "@/lib/motion";
import { DestinationImagePreview } from "./DestinationImagePreview";
import { DestinationRow, type DirectoryItem } from "./DestinationRow";

gsap.registerPlugin(useGSAP);

/** Mirrors the media query in styles/destinations.css. */
const floating =
  "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const glide = bezier(easing.menu);
const open = "inset(0% 0% 0% 0%)",
  shut = "inset(50% 50% 50% 50%)";
const tilt = 4,
  margin = 20,
  clearance = 56;
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));

function attach(list: HTMLElement) {
  const rows = [...list.querySelectorAll<HTMLElement>(".destination-row")];
  const names = rows.map((r) => r.querySelector<HTMLElement>(".destination-name")!);
  const preview = list.querySelector<HTMLElement>(".destination-preview")!;
  const frame = preview.firstElementChild as HTMLElement;
  const shots = [...frame.children] as HTMLElement[];
  const section = list.closest<HTMLElement>(".destinations") ?? list;
  const side = getComputedStyle(list).direction === "rtl" ? -1 : 1;
  let current = -1,
    shown = -1,
    layer = 0,
    targetX = 0;

  gsap.set(frame, { autoAlpha: 0, scale: 0.92 });
  gsap.set(shots, { autoAlpha: 0 });
  const follow = { duration: seconds("follow"), ease: "power3.out" };
  const xTo = gsap.quickTo(preview, "x", follow);
  const yTo = gsap.quickTo(preview, "y", follow);
  const turnTo = gsap.quickTo(preview, "rotation", { duration: 0.6, ease: "power3.out" });

  // Lean into horizontal travel and settle level again.
  const lean = () => {
    const lag = targetX - Number(gsap.getProperty(preview, "x"));
    turnTo(clamp(lag / 40, -1, 1) * tilt);
  };

  const place = (clientX: number, clientY: number, jump: boolean) => {
    const box = list.getBoundingClientRect(),
      bounds = section.getBoundingClientRect();
    const w = preview.offsetWidth,
      h = preview.offsetHeight;
    const widest = Math.max(...names.map((n) => n.offsetWidth));
    const arrow = rows[0].querySelector<HTMLElement>(".destination-arrow")!.offsetWidth + 32;
    // Work from the inline start, then mirror.
    const from = widest + clearance,
      to = box.width - arrow - w;
    const along = side > 0 ? clientX - box.left : box.right - clientX;
    const start = clamp(along - w / 2, Math.min(from, to), to);
    const x = side > 0 ? start : box.width - start - w;
    const y = clamp(clientY - box.top - h / 2, bounds.top - box.top + margin, bounds.bottom - box.top - h - margin);
    targetX = x;
    if (jump) {
      xTo(x, x);
      yTo(y, y);
      turnTo(0, 0);
    } else {
      xTo(x);
      yTo(y);
    }
  };

  const show = (i: number, clientX: number, clientY: number) => {
    if (i === current) return;
    const entering = current < 0;
    if (!entering) rows[current].removeAttribute("data-active");
    current = i;
    rows[i].setAttribute("data-active", "");
    list.setAttribute("data-engaged", "");
    const hidden = Number(gsap.getProperty(frame, "opacity")) < 0.05;
    place(clientX, clientY, hidden);
    if (entering) {
      gsap.ticker.add(lean);
      gsap.to(frame, { autoAlpha: 1, scale: 1, duration: seconds("previewIn"), ease: glide, overwrite: true });
    }
    if (i === shown && !hidden) return;
    const shot = shots[i];
    if (hidden) {
      gsap.killTweensOf(shots);
      gsap.set(shots, { autoAlpha: 0 });
      gsap.set(shot, { autoAlpha: 1, clipPath: open, scale: 1, zIndex: ++layer });
    } else {
      gsap.set(shot, { autoAlpha: 1, zIndex: ++layer });
      gsap.fromTo(
        shot,
        { clipPath: shut, scale: 1.15 },
        {
          clipPath: open,
          scale: 1,
          duration: seconds("previewSwap"),
          ease: glide,
          overwrite: true,
          onComplete: () => {
            if (shown !== i) return;
            const rest = shots.filter((s) => s !== shot);
            gsap.killTweensOf(rest);
            gsap.set(rest, { autoAlpha: 0 });
          },
        },
      );
    }
    shown = i;
  };

  const hide = () => {
    if (current < 0) return;
    rows[current].removeAttribute("data-active");
    list.removeAttribute("data-engaged");
    current = -1;
    gsap.ticker.remove(lean);
    turnTo(0);
    gsap.to(frame, { autoAlpha: 0, scale: 0.92, duration: seconds("previewOut"), ease: "power2.out", overwrite: true });
  };

  const index = (target: EventTarget | null) => {
    const row = (target as Element | null)?.closest?.<HTMLElement>(".destination-row");
    return row ? rows.indexOf(row) : -1;
  };
  let pointer: { x: number; y: number } | null = null;
  let byPointer = false;
  const track = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointer = { x: e.clientX, y: e.clientY };
    const i = index(e.target);
    if (i < 0) return;
    byPointer = true;
    if (i !== current) show(i, e.clientX, e.clientY);
    else place(e.clientX, e.clientY, false);
  };
  const focus = (e: FocusEvent) => {
    const i = index(e.target);
    if (i < 0 || !rows[i].matches(":focus-visible")) return;
    const r = rows[i].getBoundingClientRect();
    byPointer = false;
    show(i, r.left + r.width * (side > 0 ? 0.7 : 0.3), r.top + r.height / 2);
  };
  const blur = (e: FocusEvent) => {
    if (index(e.relatedTarget) < 0 && !list.matches(":hover")) hide();
  };
  const leave = () => {
    if (!rows.some((r) => r.matches(":focus-visible"))) hide();
  };
  // Scrolling can bring a row under a resting pointer without any pointer event.
  const scrolled = () => {
    if (!pointer || (current >= 0 && !byPointer)) return;
    const box = list.getBoundingClientRect();
    const inside = pointer.x >= box.left && pointer.x <= box.right && pointer.y >= box.top && pointer.y <= box.bottom;
    const i = inside ? index(document.elementFromPoint(pointer.x, pointer.y)) : -1;
    if (i < 0) {
      leave();
      return;
    }
    byPointer = true;
    if (i !== current) show(i, pointer.x, pointer.y);
    else place(pointer.x, pointer.y, false);
  };
  // A wheel event also reveals where a pointer that has not moved yet is resting.
  const wheel = (e: WheelEvent) => {
    pointer = { x: e.clientX, y: e.clientY };
  };
  const gone = (e: PointerEvent) => {
    if (!e.relatedTarget) pointer = null;
  };

  window.addEventListener("pointermove", track, { passive: true });
  window.addEventListener("pointerover", track, { passive: true });
  window.addEventListener("pointerout", gone, { passive: true });
  window.addEventListener("scroll", scrolled, { passive: true });
  window.addEventListener("wheel", wheel, { passive: true, capture: true });
  list.addEventListener("pointerleave", leave);
  list.addEventListener("focusin", focus);
  list.addEventListener("focusout", blur);
  return () => {
    gsap.ticker.remove(lean);
    gsap.killTweensOf([preview, frame, ...shots]);
    window.removeEventListener("pointermove", track);
    window.removeEventListener("pointerover", track);
    window.removeEventListener("pointerout", gone);
    window.removeEventListener("scroll", scrolled);
    window.removeEventListener("wheel", wheel, { capture: true });
    list.removeEventListener("pointerleave", leave);
    list.removeEventListener("focusin", focus);
    list.removeEventListener("focusout", blur);
    list.removeAttribute("data-engaged");
    rows.forEach((r) => r.removeAttribute("data-active"));
  };
}

export function DestinationList({ l, items }: { l: Locale; items: DirectoryItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(floating, () => attach(ref.current!));
      return () => mm.revert();
    },
    { scope: ref },
  );

  // Fetch the previews shortly before they are needed.
  useEffect(() => {
    const query = window.matchMedia(floating);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && query.matches) {
          setLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "1600px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="destination-list">
      <ul>
        {items.map((item) => (
          <DestinationRow key={item.id} l={l} item={item} />
        ))}
      </ul>
      <DestinationImagePreview items={items} load={load} />
    </div>
  );
}
