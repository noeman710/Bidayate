/** Whether the loading screen has opened. Entrances wait for it, so nobody misses them. */
let shown = false;
const waiting = new Set<() => void>();

export const pageShown = () => shown;

export function showPage() {
  shown = true;
  for (const run of waiting) run();
  waiting.clear();
}

/** Runs now, or as soon as the page shows. Returns a way to cancel. */
export function whenShown(run: () => void) {
  if (shown) run();
  else waiting.add(run);
  return () => void waiting.delete(run);
}
