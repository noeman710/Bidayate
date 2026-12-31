"use client";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { shareLenis } from "@/lib/scroll";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(useGSAP, ScrollTrigger);
const desktop = "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
export function Motion({ enabled }: { enabled: boolean }) {
  const path = usePathname();
  useGSAP(
    () => {
      if (!enabled) return;
      const mm = gsap.matchMedia();
      mm.add(desktop, () => {
        const scroll = new Lenis({
          autoRaf: false,
          prevent: (node) =>
            node.hasAttribute("data-lenis-prevent") || document.body.hasAttribute("data-scroll-locked"),
        });
        const tick = (seconds: number) => scroll.raf(seconds * 1000);
        scroll.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        shareLenis(scroll);
        // Pressing a button ends the glide, so the page never slides away from under the pointer.
        const settle = () => {
          if (scroll.isScrolling) scroll.reset();
        };
        window.addEventListener("pointerdown", settle, { capture: true, passive: true });
        // Radix owns the modal lifetime, including Escape and route unmounts.
        let paused = false;
        const sync = () => {
          if (document.body.hasAttribute("data-scroll-locked")) {
            if (!scroll.isStopped) {
              scroll.stop();
              paused = true;
            }
          } else if (paused) {
            scroll.start();
            paused = false;
          }
        };
        const observer = new MutationObserver(sync);
        observer.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });
        sync();
        let live = true;
        document.fonts.ready.then(() => {
          if (live) ScrollTrigger.refresh();
        });
        return () => {
          live = false;
          observer.disconnect();
          gsap.ticker.remove(tick);
          window.removeEventListener("pointerdown", settle, { capture: true });
          scroll.off("scroll", ScrollTrigger.update);
          shareLenis(null);
          scroll.destroy();
        };
      });
      return () => mm.revert();
    },
    { dependencies: [path, enabled], revertOnUpdate: true },
  );
  return null;
}
