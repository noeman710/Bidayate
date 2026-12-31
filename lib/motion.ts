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
  tone: 700,
  /** The rest of the logo filling once the page is ready. */
  loader: 450,
  loaderOut: 250,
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
export const intent = {
  hover: 300,
  grace: 180,
  swap: 120,
  swapDelay: 100,
  copied: 2000,
  stagger: 50,
  errorStagger: 80,
  cascadeStagger: 90,
  cascadeCap: 540,
  /** The longest the loading screen waits for a slow page. */
  loaderCap: 4000,
  /** Skeletons stay hidden this long, so fast answers show no flash. */
  skeleton: 150,
} as const;

export const media = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  hover: "(hover: hover) and (pointer: fine)",
  /** Computers: a mouse or trackpad and room for it. Leaves out phones and tablets in either direction. */
  computer: "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
} as const;

export type Duration = keyof typeof duration;
export const seconds = (name: Duration) => duration[name] / 1000;

export const motionVariables = Object.fromEntries([
  ...Object.entries(duration).map(([k, v]) => [`--t-${k}`, `${v}ms`]),
  ["--t-swap-delay", `${intent.swapDelay}ms`],
  ["--t-error-stagger", `${intent.errorStagger}ms`],
  ["--t-cascade-stagger", `${intent.cascadeStagger}ms`],
  ["--t-loader-cap", `${intent.loaderCap}ms`],
  ["--t-skeleton-wait", `${intent.skeleton}ms`],
  ...Object.entries(easing).map(([k, v]) => [`--ease-${k}`, `cubic-bezier(${v.join(",")})`]),
]) as Record<string, string>;

/** Evaluates a CSS cubic-bezier so GSAP follows the same curve. */
export function bezier([x1, y1, x2, y2]: readonly [number, number, number, number]) {
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    if (x <= 0 || x >= 1) return x;
    let low = 0,
      high = 1,
      t = x;
    for (let i = 0; i < 20; i++) {
      t = (low + high) / 2;
      if (at(x1, x2, t) < x) low = t;
      else high = t;
    }
    return at(y1, y2, t);
  };
}
export const ease = {
  enter: bezier(easing.enter),
  exit: bezier(easing.exit),
  state: bezier(easing.state),
  dial: bezier(easing.dial),
};

/** The page turns navy while a section spans these shares of the viewport height. */
export const tone = { enter: 0.62, leave: 0.56 } as const;

/** The globe. Angles are degrees, heights are shares of the globe radius, times are milliseconds. */
export const globe = {
  /** The office in Laayoune, where every route starts. */
  origin: { lat: 27.15, lng: -13.2 },
  rest: { lat: 22, lng: 5 },
  /** How far the view leans from the office to the country, and the steepest view. */
  lean: 0.62,
  tilt: 42,
  altitude: 1.75,
  travel: 1300,
  /** Satellite images and how they are lit. `cover` is how solid the clouds are, `shade` how dark the far side gets, `rim` how strong the haze is. */
  earth: {
    images: { earth: "/images/earth/earth.webp", clouds: "/images/earth/clouds.webp" },
    clouds: { cover: 0.8, lap: 420 },
    shade: 0.16,
    rim: 0.7,
    sharpness: 8,
  },
  land: 0.004,
  raised: 0.012,
  lift: 500,
  arc: { width: 0.7, height: 0.4, dash: 0.55, gap: 0.12, time: 2600 },
  pin: { radius: 0.6, height: 0.014, ring: 5, speed: 2.2, every: 1100 },
} as const;

/** The country directory: rows before "Show all" and milliseconds spent on each popular country. */
export const directory = { shown: 12, visit: 4200 } as const;

/** The airplane on every public page, on computers only. Lengths are CSS pixels, times are seconds. */
export const flight = {
  /** Width of the plane on desktop; the flag scales with it. */
  plane: 42,
  /** Cruising speed around the hero title and button. */
  speed: 190,
  /** Clearance from the title and the button. */
  title: { x: 56, y: 38 },
  button: { x: 72, y: 42 },
  /** Squares the loop off so it clears the corners of the title. */
  corner: 0.86,
  /** Size where the route passes between the text and the button. */
  far: 0.5,
  /** Scroll distance after which it leaves the route and circles the pointer. */
  leaveAt: 24,
  /** The circle around the pointer. It breathes and tilts slowly, so no two laps are the same. */
  orbit: { radius: 104, breathe: 16, squash: 0.76, turn: 1.55, sway: 0.35, lead: 0.7 },
  /** On the form page: slow, no stars, no pointer. `room` is the narrowest lane worth using, `clearance` the gap kept to the form. */
  calm: { speed: 42, room: 200, clearance: 36 },
  /** Higher is lazier. */
  delay: { route: 0.16, follow: 0.42, arrive: 1.1 },
  topSpeed: 1300,
  /** How far the wings tip in a turn. */
  bank: 0.32,
  /** Fastest turn, in degrees a second. */
  steer: 400,
  /** While the page scrolls the nose follows it, down or up. `shift` moves the circle the same way. */
  scroll: { pull: 2, ease: 9, top: 2400, shift: 0.05 },
  /** The towed flag: size, tow line, how far it may swing from straight behind the plane and bend along its length (radians), folds, and seconds before the next country. */
  flag: {
    width: 44,
    height: 29,
    rope: 15,
    swing: 0.4,
    bend: 0.7,
    slices: 20,
    wave: 2,
    pace: 8,
    turn: 6,
    every: 9,
    swap: 1.1,
  },
  /** The trail of stars, coloured from the flag: spacing, sideways scatter, life, smallest and largest radius, strength and spin. */
  stars: {
    every: 15,
    scatter: 10,
    life: 1.8,
    from: 3,
    to: 9,
    strength: 0.95,
    drift: 8,
    spin: 1.2,
    twinkle: 9,
    tail: 0.5,
  },
} as const;
