"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { duration, intent, media } from "@/lib/motion";
import { pageShown, showPage } from "@/lib/page-shown";

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const loaded = () =>
  document.readyState === "complete"
    ? undefined
    : new Promise((done) => window.addEventListener("load", done, { once: true }));

/**
 * The logo fills like water each time the site is opened or reloaded, then the page shows.
 * The water follows the real loading: it rises slowly while the page loads and quickly once it is ready.
 * It is part of the first HTML, never blocks a click, and leaves by itself if scripts fail (styles/loader.css).
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<"fill" | "leave" | "gone">(() => (pageShown() ? "gone" : "fill"));
  useEffect(() => {
    if (pageShown()) return;
    let cancelled = false;
    const fill = () =>
      Promise.allSettled(
        root
          .current!.querySelector(".loader-fill")!
          .getAnimations()
          .map((animation) => {
            const left = intent.loaderCap - Number(animation.currentTime ?? 0);
            animation.updatePlaybackRate(Math.max(1, left / duration.loader));
            return animation.finished;
          }),
      );
    // Nothing to play: motion is reduced, or the scripts came so late that the screen already left.
    const still = window.matchMedia(media.reduced).matches || getComputedStyle(root.current!).visibility === "hidden";
    const ready = still ? Promise.resolve() : Promise.all([loaded(), document.fonts.ready]).then(fill);
    void Promise.race([ready, pause(intent.loaderCap)]).then(async () => {
      if (cancelled) return;
      showPage();
      setStep("leave");
      await pause(still ? 0 : duration.loaderOut);
      setStep("gone");
    });
    return () => {
      cancelled = true;
    };
  }, []);
  if (step === "gone") return null;
  const logo = <Image src="/bidayate.svg" alt="" width={674} height={256} unoptimized priority />;
  return (
    <div ref={root} className="loader" data-step={step} aria-hidden="true">
      <div className="loader-logo">
        {logo}
        <div className="loader-fill">{logo}</div>
      </div>
    </div>
  );
}
