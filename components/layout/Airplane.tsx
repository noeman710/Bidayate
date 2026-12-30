"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { flagSrc, flagTour } from "@/content/destinations";
import { flight, media } from "@/lib/motion";

type Point = { x: number; y: number; size: number };
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const turn = (from: number, to: number) => ((to - from + 540) % 360) - 180;

/** Critically damped easing that keeps its velocity, so a moving target never causes a jolt. */
function damp(from: number, to: number, speed: number, time: number, dt: number): [number, number] {
  const omega = 2 / time,
    x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x ** 3);
  const reach = flight.topSpeed * time,
    change = clamp(from - to, -reach, reach);
  const goal = from - change,
    pull = (speed + omega * change) * dt;
  return [goal + (change + pull) * decay, (speed - omega * pull) * decay];
}

/** A closed curve through the points, sampled at even distances. */
function route(points: Point[]) {
  const samples: (Point & { d: number })[] = [];
  const steps = 40,
    n = points.length;
  let length = 0;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const mix = (key: keyof Point) =>
        0.5 *
        (2 * b[key] +
          (c[key] - a[key]) * t +
          (2 * a[key] - 5 * b[key] + 4 * c[key] - e[key]) * t * t +
          (3 * b[key] - a[key] - 3 * c[key] + e[key]) * t ** 3);
      const p = { x: mix("x"), y: mix("y"), size: b.size + (c.size - b.size) * t };
      const last = samples.at(-1);
      if (last) length += Math.hypot(p.x - last.x, p.y - last.y);
      samples.push({ ...p, d: length });
    }
  }
  const first = samples[0],
    last = samples.at(-1)!;
  length += Math.hypot(first.x - last.x, first.y - last.y);
  samples.push({ ...first, d: length });
  return {
    /** Distance along the route of the spot closest to a position. */
    near(x: number, y: number) {
      return samples.reduce((best, p) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(best.x - x, best.y - y) ? p : best))
        .d;
    },
    at(distance: number): Point {
      const d = ((distance % length) + length) % length;
      let low = 0,
        high = samples.length - 1;
      while (high - low > 1) {
        const mid = (low + high) >> 1;
        if (samples[mid].d <= d) low = mid;
        else high = mid;
      }
      const p = samples[low],
        q = samples[high],
        t = q.d > p.d ? (d - p.d) / (q.d - p.d) : 0;
      return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, size: p.size + (q.size - p.size) * t };
    },
  };
}

type Spot = { x: number; y: number };
type Flag = { image: HTMLImageElement; colors: string[] };

/** A five-pointed star with a radius of one. */
function starShape() {
  const shape = new Path2D();
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2,
      reach = i % 2 ? 0.45 : 1;
    shape.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
  }
  shape.closePath();
  return shape;
}

/** The main colours of a flag. White is left out because it disappears on the page. */
function palette(image: HTMLImageElement) {
  const sample = document.createElement("canvas");
  sample.width = 32;
  sample.height = 24;
  const context = sample.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, sample.width, sample.height);
  const { data } = context.getImageData(0, 0, sample.width, sample.height);
  const tally = new Map<string, { n: number; rgb: number[] }>();
  for (let i = 0; i < data.length; i += 4) {
    const rgb = [data[i], data[i + 1], data[i + 2]];
    if (Math.min(...rgb) > 205) continue;
    const key = rgb.map((c) => Math.round(c / 64)).join();
    const entry = tally.get(key) ?? { n: 0, rgb };
    entry.n++;
    tally.set(key, entry);
  }
  const least = sample.width * sample.height * 0.02;
  return [...tally.values()]
    .filter((c) => c.n > least)
    .sort((a, b) => b.n - a.n)
    .slice(0, 4)
    .map((c) => `rgb(${c.rgb.join(" ")})`);
}

/** The flag being towed. It changes to the next country now and then, folding away in between. */
function flagShow() {
  const loaded = new Map<string, Flag>();
  const load = (at: number) => {
    const code = flagTour[at % flagTour.length];
    if (loaded.has(code)) return;
    const image = new Image();
    image.onload = () => loaded.set(code, { image, colors: palette(image) });
    image.src = flagSrc(code);
  };
  let at = 0,
    clock = 0,
    changed = false;
  load(0);
  return {
    get code() {
      return flagTour[at % flagTour.length];
    },
    /** The current flag, and how far it is open. */
    step(dt: number) {
      const { every, swap } = flight.flag;
      clock += dt;
      if (clock > every - 3) load(at + 1);
      if (!changed && clock > every && loaded.has(flagTour[(at + 1) % flagTour.length])) {
        at++;
        changed = true;
        clock = every;
      }
      if (changed && clock > every + swap / 2) {
        changed = false;
        clock = swap / 2;
      }
      const flag = loaded.get(flagTour[at % flagTour.length]);
      const closing = clamp((every - clock) / (swap / 2), 0, 1),
        opening = clamp(clock / (swap / 2), 0, 1);
      return {
        flag,
        open: changed ? clamp((clock - every) / (swap / 2), 0, 1) : Math.min(closing, opening + (at ? 1 : 0)),
      };
    },
  };
}

/** Tows a waving flag along the flown path, with small stars in its colours behind it. */
function tow(canvas: HTMLCanvasElement, rope: HTMLCanvasElement) {
  const { every, scatter, life, from, to, strength, drift, spin, twinkle } = flight.stars;
  const banner = flight.flag,
    shape = starShape(),
    show = flagShow();
  const context = canvas.getContext("2d")!,
    cord = rope.getContext("2d")!,
    style = getComputedStyle(canvas),
    line = style.color;
  const dark = style.getPropertyValue("--ink"),
    light = style.getPropertyValue("--paper");
  const spread = (range: number) => (Math.random() * 2 - 1) * range;
  const length = banner.rope + banner.width + every;
  let stars: {
    x: number;
    y: number;
    dx: number;
    dy: number;
    age: number;
    radius: number;
    angle: number;
    spin: number;
    phase: number;
    color: string;
  }[] = [];
  let path: Spot[] = [],
    last: Spot | undefined,
    scrolled = window.scrollY,
    density = 1,
    clock = 0,
    side = 1,
    facing = 1;
  const wipe = () => {
    cord.setTransform(1, 0, 0, 1, 0, 0);
    cord.clearRect(0, 0, rope.width, rope.height);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
  };

  /** Places along the flown path at even distances behind the plane. */
  const behind = (distances: number[]) => {
    const spots: Spot[] = [];
    let walked = 0,
      i = 1;
    for (const goal of distances) {
      while (i < path.length) {
        const step = Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
        if (walked + step >= goal) {
          const t = (goal - walked) / (step || 1);
          spots.push({
            x: path[i - 1].x + (path[i].x - path[i - 1].x) * t,
            y: path[i - 1].y + (path[i].y - path[i - 1].y) * t,
          });
          break;
        }
        walked += step;
        i++;
      }
      if (i >= path.length) break;
    }
    return spots;
  };

  return {
    get code() {
      return show.code;
    },
    fit() {
      density = Math.min(window.devicePixelRatio, 2);
      for (const layer of [canvas, rope]) {
        layer.width = innerWidth * density;
        layer.height = innerHeight * density;
      }
    },
    clear() {
      stars = [];
      path = [];
      last = undefined;
      wipe();
    },
    draw(x: number, y: number, size: number, scale: number, dt: number, onPhoto: boolean, calm: boolean) {
      // Everything behind the plane stays with the page rather than the screen.
      const moved = window.scrollY - scrolled;
      scrolled = window.scrollY;
      clock += dt;
      if (Math.abs(moved) > innerHeight) {
        path = [];
        last = undefined;
      }
      for (const spot of path) spot.y -= moved;
      if (last) last.y -= moved;
      if (!path.length || Math.hypot(path[0].x - x, path[0].y - y) > 1.5) path.unshift({ x, y });
      else path[0] = { x, y };
      const grow = size * scale;
      let total = 0;
      for (let i = 1; i < path.length; i++) {
        total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
        if (total > length * grow + 20) {
          path.length = i + 1;
          break;
        }
      }
      const { flag, open } = show.step(dt);
      const slice = (banner.width * grow) / banner.slices;
      const spots = behind(Array.from({ length: banner.slices + 1 }, (_, i) => banner.rope * grow + i * slice));

      // The cloth is stiffer than the path, so it never fans out in a turn.
      const first0 = spots[0],
        end0 = spots.at(-1)!;
      spots.forEach((spot, i) => {
        const t = i / (spots.length - 1 || 1);
        spot.x += (first0.x + (end0.x - first0.x) * t - spot.x) * banner.stiff;
        spot.y += (first0.y + (end0.y - first0.y) * t - spot.y) * banner.stiff;
      });

      const tail = spots.at(-1);
      if (flag && tail && spots.length > 2) {
        last ??= tail;
        const far = Math.hypot(tail.x - last.x, tail.y - last.y),
          count = calm || far > innerHeight ? 0 : Math.floor(far / every);
        for (let i = 1; i <= count; i++) {
          const t = i / count;
          stars.push({
            x: last.x + (tail.x - last.x) * t + spread(scatter * size),
            y: last.y + (tail.y - last.y) * t + spread(scatter * size),
            dx: spread(drift),
            dy: spread(drift),
            age: 0,
            radius: (from + (to - from) * Math.random() ** 2) * size,
            angle: spread(Math.PI),
            spin: spread(spin),
            phase: spread(Math.PI),
            color: flag.colors[Math.floor(Math.random() * flag.colors.length)] ?? line,
          });
        }
        if (count || far > innerHeight) last = { ...tail };
      }
      wipe();
      stars = stars.filter((star) => {
        star.age += dt / life;
        star.x += star.dx * dt;
        star.y += star.dy * dt - moved;
        star.angle += star.spin * dt;
        return star.age < 1;
      });
      for (const star of stars) {
        const radius = star.radius * Math.min(1, star.age * 10) * (1 - star.age * 0.6) * density;
        const cos = Math.cos(star.angle) * radius,
          sin = Math.sin(star.angle) * radius;
        context.fillStyle = star.color;
        context.globalAlpha =
          strength * (1 - star.age) * (0.75 + 0.25 * Math.sin(star.age * life * twinkle + star.phase));
        context.setTransform(cos, sin, -sin, cos, star.x * density, star.y * density);
        context.fill(shape);
      }
      if (!flag || spots.length < 3) return;

      // The flag stays upright: it rolls over when the plane turns back.
      const lead = spots[0].x - spots.at(-1)!.x,
        reach = Math.hypot(lead, spots[0].y - spots.at(-1)!.y) || 1;
      if (Math.abs(lead / reach) > 0.3) facing = Math.sign(lead);
      side += (facing - side) * Math.min(1, dt * banner.turn);
      const up = side < 0 ? -1 : 1,
        height = banner.height * grow * Math.max(0.04, Math.abs(side) * open);
      const { image } = flag,
        part = image.naturalWidth / banner.slices;
      const pieces = spots.slice(0, -1).map((near, i) => {
        const next = spots[i + 1],
          gap = Math.hypot(near.x - next.x, near.y - next.y) || 1;
        const ax = (near.x - next.x) / gap,
          ay = (near.y - next.y) / gap;
        const phase = i * 0.5 - clock * banner.pace,
          lift = Math.sin(phase) * banner.wave * grow * Math.min(1, (i + 1) / 6);
        return { near, next, ax, ay, lift, wide: gap, shade: Math.cos(phase) };
      });
      // The tow line meets both corners of the flag.
      const first = pieces[0],
        nx = -first.ay * up,
        ny = first.ax * up;
      cord.setTransform(density, 0, 0, density, 0, 0);
      cord.strokeStyle = light;
      cord.lineWidth = 1.2;
      cord.beginPath();
      for (const edge of [-0.5, 0.5]) {
        cord.moveTo(x, y);
        cord.lineTo(first.near.x + nx * (height * edge + first.lift), first.near.y + ny * (height * edge + first.lift));
      }
      cord.stroke();
      for (const pass of ["edge", "cloth"] as const) {
        pieces.forEach(({ near, next, ax, ay, lift, wide, shade }, i) => {
          const start = up > 0 ? next : near;
          context.setTransform(
            ax * up * density,
            ay * up * density,
            -ay * up * density,
            ax * up * density,
            start.x * density,
            start.y * density,
          );
          if (pass === "edge") {
            context.globalAlpha = onPhoto ? 0.9 : 0.28;
            context.fillStyle = onPhoto ? light : dark;
            context.fillRect(-0.7, lift - height / 2 - 0.7, wide + 1.4, height + 1.4);
            return;
          }
          const column = up > 0 ? banner.slices - 1 - i : i;
          context.globalAlpha = 1;
          context.drawImage(
            image,
            column * part,
            0,
            part,
            image.naturalHeight,
            -0.3,
            lift - height / 2,
            wide + 0.6,
            height,
          );
          context.globalAlpha = Math.abs(shade) * 0.16;
          context.fillStyle = shade > 0 ? dark : light;
          context.fillRect(-0.3, lift - height / 2, wide, height);
        });
      }
      context.globalAlpha = 1;
    },
  };
}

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
      const hovers = window.matchMedia(media.hover).matches;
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
        if (!dt) return;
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
        const follow = !quiet && hovers && !!pointer && window.scrollY > flight.leaveAt;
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

    const query = window.matchMedia(media.motion);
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
