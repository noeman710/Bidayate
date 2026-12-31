import { flagSrc, flagTour } from "@/content/destinations";
import { flight } from "@/lib/motion";
import { clamp } from "./path";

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

/** Tows a waving flag behind the plane, with small stars in its colours behind it. */
export function tow(canvas: HTMLCanvasElement, rope: HTMLCanvasElement) {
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
  let chain: Spot[] = [],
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

  /**
   * Pulls the flag along like a banner on a tow line. Every piece keeps its distance to the one before it
   * and may only bend so far from straight behind the plane, so the flag can never fold back onto it.
   */
  const pull = (x: number, y: number, heading: number, rope: number, slice: number) => {
    let from: Spot = { x, y },
      along = heading + Math.PI;
    chain = Array.from({ length: banner.slices + 1 }, (_, i) => {
      const old = chain[i],
        most = i ? banner.bend / banner.slices : banner.swing,
        reach = i ? slice : rope;
      const seen = old ? Math.atan2(old.y - from.y, old.x - from.x) : along;
      const off = Math.atan2(Math.sin(seen - along), Math.cos(seen - along));
      along += clamp(off, -most, most);
      from = { x: from.x + Math.cos(along) * reach, y: from.y + Math.sin(along) * reach };
      return from;
    });
    return chain;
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
      chain = [];
      last = undefined;
      wipe();
    },
    draw(
      x: number,
      y: number,
      heading: number,
      size: number,
      scale: number,
      dt: number,
      onPhoto: boolean,
      calm: boolean,
    ) {
      // Everything behind the plane stays with the page rather than the screen.
      const moved = window.scrollY - scrolled;
      scrolled = window.scrollY;
      clock += dt;
      if (Math.abs(moved) > innerHeight) {
        chain = [];
        last = undefined;
      }
      for (const spot of chain) spot.y -= moved;
      if (last) last.y -= moved;
      const grow = size * scale;
      const { flag, open } = show.step(dt);
      const slice = (banner.width * grow) / banner.slices;
      const spots = pull(x, y, heading, banner.rope * grow, slice);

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
