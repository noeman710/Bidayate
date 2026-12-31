"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { flight, media } from "@/lib/motion";
import { pageShown } from "@/lib/page-shown";
import { clamp, damp, route, turn, type Point } from "./path";
import { tow } from "./tow";

type Stage = {
  /** The box the route is measured in. It moves with the page. */
  content: HTMLElement;
  title: Element;
  /** Only on Home: the plane is white over the photograph and loops around the text and button too. */
  hero?: HTMLElement;
  text?: Element;
  button?: Element;
  /** The form: the plane slows down, ignores the pointer and never enters this box. */
  quiet?: HTMLElement;
  /** Free space beside the form, when the screen is wide enough to have some. */
  lane?: HTMLElement;
};

/** What the plane flies around on the current page. Mark a page's form with `data-plane-quiet` to keep it away. */
function findStage(): Stage | undefined {
  const main = document.querySelector<HTMLElement>("main");
  const title = main?.querySelector("h1");
  if (!main || !title) return undefined;
  const hero = title.closest<HTMLElement>(".home-hero") ?? undefined;
  const content = title.parentElement!;
  if (hero) {
    const text = content.querySelector("p"),
      button = content.querySelector(".action");
    if (text && button) return { content, title, hero, text, button };
  }
  const quiet = main.querySelector<HTMLElement>("[data-plane-quiet]") ?? undefined;
  const lane = main.querySelector<HTMLElement>("[data-plane-lane]") ?? undefined;
  return {
    content,
    title,
    quiet,
    lane: lane && lane.offsetWidth >= flight.calm.room && lane.offsetHeight ? lane : undefined,
  };
}

/** Tows a flag around the title of every page, then circles the pointer once the page scrolls. Decorative only. */
export function Airplane() {
  const ref = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLCanvasElement>(null),
    cord = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    // Kept here because the last frame can run after React has cleared the refs.
    const plane = ref.current!,
      sky = air.current!,
      line = cord.current!;
    const attach = () => {
      let stage = findStage();
      let frame = stage?.hero?.getBoundingClientRect();
      const over = (x: number, y: number) =>
        frame && x > frame.left && x < frame.right && y > frame.top && y < frame.bottom ? "hero" : "page";
      const trail = tow(sky, line);
      trail.fit();
      const pos = { bank: 0, x: 0, y: 0, vx: 0, vy: 0, size: 1, angle: 0, delay: flight.delay.arrive as number };
      let path: ReturnType<typeof route> | undefined,
        travelled = 0,
        clock = 0,
        theta = 0,
        spin = 1,
        stale = true,
        following = false;
      let scrolled = window.scrollY,
        glide = 0,
        lastTop: number | undefined;
      let pointer: { x: number; y: number } | undefined;

      const measure = ({ content, title, text, button, quiet, lane }: Stage) => {
        const base = content.getBoundingClientRect();
        const box = (el: Element) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const r = (el === button || el === lane ? el : range).getBoundingClientRect();
          return {
            left: r.left - base.left,
            right: r.right - base.left,
            top: r.top - base.top,
            bottom: r.bottom - base.top,
          };
        };
        const wing = plane.offsetWidth / 2;
        const low = wing - base.left,
          high = document.documentElement.clientWidth - wing - base.left;
        const at = (x: number, y: number, size = 1): Point => ({ x: clamp(x, low, high), y, size });
        // Stay below the header, wherever the page is scrolled to.
        const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
        const t = box(title),
          { title: around, button: under, far, corner } = flight;
        const topY = Math.max(t.top - around.y, header + wing - base.top - window.scrollY);
        stale = false;
        if (lane) {
          // Beside the form: a slow oval inside the free lane.
          const free = box(lane),
            edge = wing + flight.calm.clearance / 2;
          const x = (free.left + free.right) / 2,
            y = (free.top + free.bottom) / 2;
          const w = Math.max(0, (free.right - free.left) / 2 - edge),
            h = Math.max(0, Math.min((free.bottom - free.top) / 2 - edge, w * 0.8));
          path = route(
            Array.from({ length: 8 }, (_, i) =>
              at(x + Math.cos((i * Math.PI) / 4) * w, y + Math.sin((i * Math.PI) / 4) * h),
            ),
          );
          return base;
        }
        if (!text || !button) {
          // Other pages: one loop around the title.
          const x = (t.left + t.right) / 2,
            y = (t.top + t.bottom) / 2,
            w = (t.right - t.left) / 2 + around.x,
            below = title.nextElementSibling;
          // The lower pass uses the gap between the title and the text.
          const low = below ? (t.bottom + box(below).top) / 2 : t.bottom + around.y / 2;
          const size = quiet ? far : 1;
          path = route([
            at(x - w, y, size),
            at(x - w * corner, topY + (y - topY) * (1 - corner), size),
            at(x, topY, size),
            at(x + w * corner, topY + (y - topY) * (1 - corner), size),
            at(x + w, y, size),
            at(x + w * corner, low - (low - y) * (1 - corner), far),
            at(x, low, far),
            at(x - w * corner, low - (low - y) * (1 - corner), far),
          ]);
          return base;
        }
        const p = box(text),
          b = box(button);
        const middle = (b.left + b.right) / 2,
          gapY = (p.bottom + b.top) / 2,
          buttonY = (b.top + b.bottom) / 2;
        const upperY = (t.top + p.bottom) / 2,
          crown = (t.left + t.right) / 2;
        const sideX = ((t.right - t.left) / 2 + around.x) * corner,
          shoulderY = upperY - (upperY - topY) * corner;
        const midY = (t.top + t.bottom) / 2;
        // A figure of eight that crosses between the text and the button.
        const button8 = [
          at(t.left - around.x, upperY),
          at(p.left - around.x / 2, gapY, far),
          at(middle, gapY, far),
          at(b.right + under.x / 2, gapY, far),
          at(b.right + under.x, buttonY),
          at(middle, b.bottom + under.y),
          at(b.left - under.x, buttonY),
          at(b.left - under.x / 2, gapY, far),
          at(middle, gapY, far),
          at(p.right + around.x / 2, gapY, far),
          at(t.right + around.x, upperY),
        ];
        // One lap goes around the title, the next flies over it.
        path = route([
          ...button8,
          at(crown + sideX, shoulderY),
          at(crown, topY),
          at(crown - sideX, shoulderY),
          ...button8,
          at(t.right + around.x / 2, (topY + midY) / 2),
          at(crown, midY),
          at(t.left - around.x / 3, midY),
        ]);
        return base;
      };

      const place = () => {
        plane.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) rotate(${pos.angle}deg) scale(${pos.size}, ${pos.size * (1 - pos.bank)})`;
      };

      const tick = (_: number, elapsed: number) => {
        const dt = Math.min(elapsed / 1000, 0.05);
        if (!dt || !pageShown()) return;
        if (!stage?.content.isConnected) {
          stage = findStage();
          path = undefined;
          stale = true;
        }
        if (!stage) return;
        const { content, hero, quiet } = stage;
        clock += dt;
        const { scroll } = flight;
        const moved = window.scrollY - scrolled;
        const rolling = clamp(moved / dt, -scroll.top, scroll.top);
        scrolled = window.scrollY;
        glide += (rolling - glide) * Math.min(1, dt * scroll.ease);
        frame = hero?.getBoundingClientRect();
        const fresh = !path;
        const base = stale ? measure(stage) : content.getBoundingClientRect();
        if (fresh) {
          // Arrives from the reading start of the page.
          const rtl = document.documentElement.dir === "rtl";
          pos.x = rtl ? innerWidth + plane.offsetWidth : -plane.offsetWidth;
          pos.y = base.top;
          pos.angle = rtl ? 180 : 0;
          travelled = path!.near(pos.x - base.left, pos.y - base.top);
          if (quiet) {
            const spot = path!.at(travelled);
            pos.x = base.left + spot.x;
            pos.y = base.top + spot.y;
          }
          plane.dataset.ready = "true";
        }
        const follow = !quiet && !!pointer && window.scrollY > flight.leaveAt;
        let x: number,
          y: number,
          size = 1;
        if (follow) {
          const { radius, breathe, squash, turn: pace, sway, lead } = flight.orbit;
          const dx = pos.x - pointer!.x,
            dy = pos.y - pointer!.y,
            away = Math.hypot(dx, dy);
          const seen = Math.atan2(dy, dx);
          // It keeps circling the way it was already flying.
          if (!following) {
            theta = seen;
            spin = dx * pos.vy - dy * pos.vx < 0 ? -1 : 1;
          }
          theta += spin * pace * (1 + sway * Math.sin(clock * 0.7)) * dt;
          // From afar it aims for the near side of the circle and slips into the turn.
          const outside = clamp(away / radius - 1.4, 0, 1);
          const off = Math.atan2(Math.sin(seen + spin * lead - theta), Math.cos(seen + spin * lead - theta));
          theta += off * outside * Math.min(1, dt * 4);
          const reach = radius + breathe * Math.sin(clock * 0.9),
            tilt = Math.sin(clock * 0.23) * 0.8;
          const across = Math.cos(theta - tilt) * reach,
            along = Math.sin(theta - tilt) * reach * squash;
          x = pointer!.x + across * Math.cos(tilt) - along * Math.sin(tilt);
          y = pointer!.y + across * Math.sin(tilt) + along * Math.cos(tilt) + glide * scroll.shift;
        } else {
          if (following) travelled = path!.near(pos.x - base.left, pos.y - base.top);
          const spot = path!.at(travelled);
          x = base.left + spot.x;
          y = base.top + spot.y;
          size = spot.size;
          // It waits for the plane when returning from the pointer.
          if (Math.hypot(x - pos.x, y - pos.y) < flight.orbit.radius * 1.6)
            travelled += (quiet ? flight.calm.speed : flight.speed) * dt;
        }
        following = follow;
        // Beside the form it is fixed to its lane, so scrolling never drags it across the fields.
        if (quiet) {
          const drift = base.top - (lastTop ?? base.top);
          pos.y += drift;
        }
        lastTop = base.top;
        pos.delay += ((follow ? flight.delay.follow : flight.delay.route) - pos.delay) * Math.min(1, dt * 1.5);
        [pos.x, pos.vx] = damp(pos.x, x, pos.vx, pos.delay, dt);
        [pos.y, pos.vy] = damp(pos.y, y, pos.vy, pos.delay, dt);
        pos.size += (size - pos.size) * Math.min(1, dt * 6);
        // Measured against the page, so it dives when scrolling down and climbs when scrolling up.
        const rise = pos.vy + (quiet ? 0 : glide * scroll.pull);
        const pace = Math.hypot(pos.vx, rise);
        const heading = (Math.atan2(rise, pos.vx) * 180) / Math.PI;
        // Slow drifting should not spin the nose around.
        const most = flight.steer * dt;
        const veer = clamp(turn(pos.angle, heading) * Math.min(1, dt * 9) * clamp((pace - 20) / 90, 0, 1), -most, most);
        pos.angle += veer;
        pos.bank += (clamp(Math.abs(veer / dt) / 260, 0, 1) * flight.bank - pos.bank) * Math.min(1, dt * 5);
        place();
        const tail = plane.offsetWidth * flight.stars.tail * pos.size,
          rad = (pos.angle * Math.PI) / 180;
        trail.draw(
          pos.x - Math.cos(rad) * tail,
          pos.y - Math.sin(rad) * tail,
          rad,
          pos.size,
          plane.offsetWidth / flight.plane,
          dt,
          plane.dataset.over === "hero",
          !!quiet,
        );
        plane.dataset.flag = trail.code;
        line.dataset.over = plane.dataset.over;
        plane.dataset.over = over(pos.x, pos.y);
        plane.dataset.mode = quiet ? "calm" : follow ? "follow" : "route";
        // The last word: if a layout ever leaves no room, it disappears instead of covering a field.
        const zone = quiet?.getBoundingClientRect(),
          near = flight.calm.clearance;
        const covers =
          !!zone &&
          pos.x > zone.left - near &&
          pos.x < zone.right + near &&
          pos.y > zone.top - near &&
          pos.y < zone.bottom + near;
        for (const layer of [plane, sky, line]) layer.toggleAttribute("data-hidden", covers);
      };

      const move = (e: PointerEvent) => {
        if (e.pointerType !== "touch") pointer = { x: e.clientX, y: e.clientY };
      };
      // The wheel tells where a pointer rests before it has moved.
      const roll = (e: WheelEvent) => {
        pointer = { x: e.clientX, y: e.clientY };
      };
      const observer = new ResizeObserver(() => {
        stale = true;
      });
      observer.observe(document.body);
      const resized = () => {
        stale = true;
        trail.fit();
      };
      window.addEventListener("resize", resized);
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("wheel", roll, { passive: true });
      gsap.ticker.add(tick);
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", resized);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("wheel", roll);
        gsap.ticker.remove(tick);
        trail.clear();
        delete plane.dataset.ready;
      };
    };

    const query = window.matchMedia(`${media.motion} and ${media.computer}`);
    let stop = query.matches ? attach() : undefined;
    const change = () => {
      stop?.();
      stop = query.matches ? attach() : undefined;
    };
    query.addEventListener("change", change);
    return () => {
      query.removeEventListener("change", change);
      stop?.();
    };
  }, []);

  return (
    <>
      <canvas ref={cord} className="plane-cord" aria-hidden="true" />
      <canvas ref={air} className="plane-trail" aria-hidden="true" />
      <div ref={ref} className="airplane" aria-hidden="true">
        <svg viewBox="0 0 64 64" focusable="false">
          <path d="M61 32c0-2.4-4.6-4.4-10.2-4.4H39.2L25.4 7.2a2.6 2.6 0 0 0-2.2-1.2h-3.5c-.9 0-1.5.9-1.2 1.7l7 19.9H13.6l-5-6.6a2 2 0 0 0-1.6-.8H4.8c-.8 0-1.4.8-1.1 1.6L6.8 32l-3.1 10.200c-.3.8.3 1.600 1.100 1.600H7a2 2 0 0 0 1.600-.8l5-6.600h11.900l-7 19.900c-.3.8.3 1.700 1.200 1.700h3.500c.9 0 1.700-.5 2.200-1.200l13.800-20.400h11.600C56.400 36.400 61 34.400 61 32Z" />
        </svg>
      </div>
    </>
  );
}
