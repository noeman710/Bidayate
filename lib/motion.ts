/** Single source for Bidayate motion. Durations are milliseconds. */
export const duration = {
  press: 70,
  exit: 110,
  feedback: 150,
  reveal: 180,
  step: 220,
  expand: 240,
  image: 320,
  hero: 1200,
  dial: 1200,
  orbit: 24000,
  follow: 450,
  previewIn: 300,
  previewOut: 300,
  previewSwap: 600,
  nudge: 500,
  directory: 280,
  errorIn: 800,
  errorFollow: 700,
  article: 450,
  process: 750,
  processState: 550,
  processFill: 160,
  processGlide: 900,
  cascade: 900,
  cascadeMedia: 1400,
  menu: 400,
  flight: 560,
  wave: 560,
  waveOut: 380,
  dissolve: 500,
  swap: 1000,
} as const;

export const easing = {
  enter: [0.2, 0, 0, 1],
  exit: [0.4, 0, 1, 1],
  state: [0.2, 0, 0.38, 0.9],
  menu: [0.22, 1, 0.36, 1],
  dial: [0.25, 0, 0.45, 1],
  quart: [0.25, 1, 0.5, 1],
  // CSS equivalents of GSAP power2.out.
  cubic: [0.33, 1, 0.68, 1],
  wave: [0.33, 0.1, 0.25, 1],
} as const;

/** Intent and feedback holds. These are not animation durations. */
export const intent = { hover: 300, grace: 180, swap: 120, swapDelay: 100, copied: 2000, stagger: 50, errorStagger: 80, cascadeStagger: 90, cascadeCap: 540 } as const;

export const media = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  hover: "(hover: hover) and (pointer: fine)",
} as const;

export type Duration = keyof typeof duration;
export const seconds = (name: Duration) => duration[name] / 1000;

export const motionVariables = Object.fromEntries([
  ...Object.entries(duration).map(([k, v]) => [`--t-${k}`, `${v}ms`]),
  ["--t-swap-delay", `${intent.swapDelay}ms`],
  ["--t-error-stagger", `${intent.errorStagger}ms`],
  ["--t-cascade-stagger", `${intent.cascadeStagger}ms`],
  ...Object.entries(easing).map(([k, v]) => [`--ease-${k}`, `cubic-bezier(${v.join(",")})`]),
]) as Record<string, string>;

/** Evaluates a CSS cubic-bezier so GSAP follows the same curve. */
export function bezier([x1, y1, x2, y2]: readonly [number, number, number, number]) {
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    if (x <= 0 || x >= 1) return x;
    let low = 0, high = 1, t = x;
    for (let i = 0; i < 20; i++) {
      t = (low + high) / 2;
      if (at(x1, x2, t) < x) low = t; else high = t;
    }
    return at(y1, y2, t);
  };
}
export const ease = { enter: bezier(easing.enter), exit: bezier(easing.exit), state: bezier(easing.state), dial: bezier(easing.dial) };
