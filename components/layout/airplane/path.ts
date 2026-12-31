import { flight } from "@/lib/motion";

export type Point = { x: number; y: number; size: number };
export const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
export const turn = (from: number, to: number) => ((to - from + 540) % 360) - 180;

/** Critically damped easing that keeps its velocity, so a moving target never causes a jolt. */
export function damp(from: number, to: number, speed: number, time: number, dt: number): [number, number] {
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
export function route(points: Point[]) {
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
