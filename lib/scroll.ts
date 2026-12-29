import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const shareLenis = (instance: Lenis | null) => { lenis = instance; };

/** Moves the page at once, keeping Lenis in step. */
export function jumpTo(top: number) {
  if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: "instant" });
}

/** Glides the page through the shared Lenis instance. `done` runs once it arrives or is interrupted. */
export function glideTo(top: number, duration: number, done: () => void) {
  const events = ["wheel", "touchstart", "keydown", "pointerdown"];
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    events.forEach(name => window.removeEventListener(name, finish));
    done();
  };
  const timer = setTimeout(finish, duration * 1000 + 400);
  events.forEach(name => window.addEventListener(name, finish, { passive: true }));
  if (lenis) lenis.scrollTo(top, { duration, onComplete: finish });
  else window.scrollTo({ top, behavior: "smooth" });
}
