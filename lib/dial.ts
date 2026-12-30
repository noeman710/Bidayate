/** Pure geometry for the service dial. Distances are in items from the active one. */

export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
export const wrap = (i: number, count: number) => ((i % count) + count) % count;
/** Signed shortest distance from `progress` to item `i` on a loop. */
export const offset = (i: number, progress: number, count: number) => wrap(i - progress + count / 2, count) - count / 2;

export type DialGeometry = {
  stacked: boolean;
  /** Titles sit centered instead of on an arc. */
  centered: boolean;
  /** 1 in LTR, -1 in RTL. */
  side: 1 | -1;
  width: number;
  height: number;
  /** Radius of the circle around the Explore button. */
  radius: number;
  /** Radius of the guide line. */
  guide: number;
  /** Radius the titles travel on. */
  reach: number;
  /** Radians between neighbours. */
  step: number;
  /** Pixels between neighbours near the center. */
  spacing: number;
  /** Neighbours shown on each side. */
  half: number;
  /** Vertical center of the active title inside the panel. */
  center: number;
  /** Horizontal position of the guide circle's center inside the panel. */
  origin: number;
  /** Extra room left under the active title for its description. */
  room: number;
};

export type DialFrame = {
  width: number;
  height: number;
  stacked: boolean;
  side: 1 | -1;
  count: number;
  /** Diameter of the Explore button. */
  button: number;
  /** Space the controls take at the bottom of the panel. */
  controls: number;
};

export type DialFit = { size: number; column: number; noteColumn: number; wrapped: boolean; centered: boolean };

const margins = ({ width, button }: DialFrame) => ({
  edge: clamp(width * 0.045, 16, 40),
  gap: clamp(width * 0.05, 18, 40),
  least: Math.max(button / 2 + 28, width * 0.3),
});

/** Chooses a title size and column width. `widest` and `note` are single-line widths. */
export function dialFit(frame: DialFrame, size: number, widest: number, note: number): DialFit {
  const { width, stacked } = frame;
  if (stacked) {
    // Wide stacked panels keep the arc; phones get a centered selector.
    const arc = width * 0.6;
    if (width >= 560 && widest <= arc && note <= arc)
      return { size, column: arc, noteColumn: arc, wrapped: false, centered: false };
    const column = width - 40;
    const fit = Math.min(size, (size * column) / Math.max(1, widest));
    const wrapped = fit < Math.min(size, 21);
    return { size: wrapped ? Math.min(size, 22) : fit, column, noteColumn: column, wrapped, centered: true };
  }
  const { edge, gap, least } = margins(frame);
  const column = width - least - gap - edge;
  const fit = Math.min(size, (size * column) / Math.max(1, widest));
  const floor = Math.min(size, width >= 560 ? 29 : 22);
  if (fit >= floor) return { size: fit, column, noteColumn: column, wrapped: false, centered: false };
  // Long translations break over two lines rather than shrinking further.
  return {
    size: floor,
    column: Math.min(column, Math.max(column * 0.85, ((widest * floor) / size) * 0.62)),
    noteColumn: column,
    wrapped: true,
    centered: false,
  };
}

export type DialBlock = { size: number; used: number; tall: number; noteTall: number; centered: boolean };

/** `used` is the widest label, `tall` the tallest title and `noteTall` the tallest description. */
export function dialGeometry(frame: DialFrame, { size, used, tall, noteTall, centered }: DialBlock): DialGeometry {
  const { width, height, stacked, side, count, button, controls } = frame;
  const most = Math.floor((count - 1) / 2);
  const base = { stacked, centered, side, width, height, origin: 0 };
  const room = noteTall * (stacked ? 0.85 : 0.62);

  if (stacked) {
    const top = button / 2 + 6;
    const bottom = height - controls;
    const area = bottom - top;
    const below = room;
    const center = top + area / 2 - below * 0.3;
    const free = Math.min(center - top - below * 0.4, bottom - center - below) - tall / 2;
    const least = Math.max(tall + 6, size * 1.7);
    const half = clamp(Math.floor(free / least), 1, Math.min(2, most));
    const spacing = Math.max(least, Math.min(62, free / half));
    const radius = Math.min(width * 0.46, 320);
    if (centered) return { ...base, radius, guide: 0, reach: 0, step: 0, spacing, half, center, room };
    const reach = 328;
    return {
      ...base,
      radius,
      guide: 300,
      reach,
      step: Math.asin(spacing / reach),
      spacing,
      half,
      center,
      room,
      origin: (width - used) / 2 + 20 - reach,
    };
  }

  const { edge, gap } = margins(frame);
  const inset = Math.max(button / 2 + 16, Math.min(width * 0.53, height * 0.46, width - used - gap - edge));
  const least = Math.max(size * 1.9, tall + 16);
  const span = height / 2 - controls - tall / 2 - room;
  // When long titles leave little room, the circle grows and its center recedes behind the divider.
  const reach = Math.max(inset + gap, Math.min(span, 280) * 1.25, least * 3.2);
  const radius = Math.max(inset, Math.min(reach - gap, height * 0.46));
  let half = Math.min(most, 3);
  const angle = (s: number) => Math.asin(clamp(s / reach, 0.02, 0.7));
  // The widest sweep that keeps the outermost title clear of the controls.
  const sweep = Math.min(1.15, Math.asin(clamp(span / reach)));
  while (half > 1 && angle(least) * half > sweep) half--;
  const spacing = clamp(
    Math.min(reach * Math.sin(sweep / half), Math.max(least, reach * 0.34)),
    least,
    Math.max(least, 112),
  );
  return {
    ...base,
    origin: inset + gap - reach,
    guide: reach - gap,
    radius,
    reach,
    spacing,
    half,
    room,
    step: angle(spacing),
    center: height / 2,
  };
}

export type DialPoint = { x: number; y: number; near: number; opacity: number; scale: number; shown: boolean };

/** Position of a title relative to the panel's inline start and top. */
export function dialPoint(g: DialGeometry, d: number): DialPoint {
  const far = Math.abs(d);
  const near = clamp(1 - far);
  const push = (d > 0 ? g.room : -g.room * 0.4) * clamp(far);
  let x = g.width / 2,
    y: number;
  if (g.centered) y = g.center + d * g.spacing + push;
  else {
    const angle = d * g.step;
    x = g.origin + g.reach * Math.cos(angle);
    y = g.center + g.reach * Math.sin(angle) + push;
  }
  // Neighbours stay legible; the fade deepens toward the edge and ends before the loop seam.
  const rest = 1 - 0.3 * clamp((far - 1) / Math.max(1, g.half - 1));
  const edge = clamp((g.half + 0.5 - far) / 0.5);
  return { x, y, near, opacity: rest * edge, scale: 0.88 + 0.12 * near, shown: edge > 0.01 };
}
