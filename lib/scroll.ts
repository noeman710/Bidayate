import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const shareLenis = (instance: Lenis | null) => {
  lenis = instance;
};

/** Moves the page at once, keeping Lenis in step. */
export function jumpTo(top: number) {
  lenis?.scrollTo(top, { immediate: true, force: true });
  // Lenis skips the move when it has not yet seen a native scroll.
  if (Math.abs(window.scrollY - top) >= 1) window.scrollTo({ top, behavior: "instant" });
}

let homeward = false;
/** Asks the next page to open at its top. */
export const goHome = () => {
  homeward = true;
};
export function arriveHome() {
  if (!homeward) return;
  homeward = false;
  jumpTo(0);
}

/** Glides the page through the shared Lenis instance. `done` runs once it arrives or is interrupted. */
export function glideTo(top: number, duration: number, done: () => void) {
  const events = ["wheel", "touchstart", "keydown", "pointerdown"];
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    events.forEach((name) => window.removeEventListener(name, finish));
    done();
  };
  const timer = setTimeout(finish, duration * 1000 + 400);
  events.forEach((name) => window.addEventListener(name, finish, { passive: true }));
  if (lenis) {
    // A native jump may not have reached Lenis yet.
    if (lenis.isScrolling !== "smooth" && Math.abs(lenis.animatedScroll - lenis.actualScroll) > 1)
      jumpTo(lenis.actualScroll);
    lenis.scrollTo(top, { duration, onComplete: finish });
  } else window.scrollTo({ top, behavior: "smooth" });
}
