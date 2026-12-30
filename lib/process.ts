const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n));

/**
 * Scroll ranges for each step, measured from the point where the panel sticks.
 * `centers` are step centers relative to the top of the list. A step hands over
 * to the next halfway between the points where each faces the anchor.
 */
export function processRanges(centers: number[], anchor: number, runway: number) {
  const n = centers.length;
  const facing = centers.map((c) => c - anchor);
  const bounds = [0];
  for (let i = 1; i < n; i++) {
    // Keep every range usable, whatever the translated text heights.
    const room = (runway / n) * 0.6;
    bounds.push(clamp((facing[i - 1] + facing[i]) / 2, bounds[i - 1] + room, runway - room * (n - i)));
  }
  bounds.push(runway);
  const stops = facing.map((f, i) => {
    if (i === 0) return 0;
    if (i === n - 1) return runway;
    const pad = (bounds[i + 1] - bounds[i]) * 0.4;
    return clamp(f, bounds[i] + pad, bounds[i + 1] - pad);
  });
  return { bounds, stops };
}

/** The active step and overall progress, counted in steps, for a scroll offset. */
export function processAt(bounds: number[], offset: number, lead = 0) {
  const n = bounds.length - 1;
  let index = 0;
  while (index < n - 1 && offset >= bounds[index + 1]) index++;
  const from = index === 0 ? bounds[0] - lead : bounds[index];
  return { index, progress: index + clamp((offset - from) / Math.max(1, bounds[index + 1] - from)) };
}
