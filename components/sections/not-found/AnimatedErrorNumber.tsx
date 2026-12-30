"use client";

import { useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { media, seconds } from "@/lib/motion";

gsap.registerPlugin(useGSAP);

const lift = 14;

/**
 * The entrance runs in CSS from the first paint. GSAP lifts the digits near
 * the pointer. Digits always read left to right.
 */
export function AnimatedErrorNumber({ value = "404" }: { value?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const box = root.current;
      if (!box) return;
      const mm = gsap.matchMedia();
      mm.add(`${media.motion} and ${media.hover}`, () => {
        const digits = [...box.querySelectorAll<HTMLElement>(".error-digit-face")];
        const follow = digits.map((digit) =>
          gsap.quickTo(digit, "y", { duration: seconds("errorFollow"), ease: "power3.out" }),
        );
        const move = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          digits.forEach((digit, i) => {
            const r = digit.parentElement!.getBoundingClientRect();
            const distance = Math.abs(event.clientX - (r.left + r.width / 2)) / r.width;
            const near = Math.max(0, 1 - distance / 1.2);
            follow[i](-lift * near * near * (3 - 2 * near));
          });
        };
        const rest = () => follow.forEach((to) => to(0));
        box.addEventListener("pointermove", move);
        box.addEventListener("pointerleave", rest);
        return () => {
          box.removeEventListener("pointermove", move);
          box.removeEventListener("pointerleave", rest);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="error-number" dir="ltr" role="img" aria-label={value}>
      {[...value].map((digit, i) => (
        <span key={i} className="error-digit" style={{ "--i": i } as CSSProperties} aria-hidden="true">
          <span className="error-digit-face">{digit}</span>
        </span>
      ))}
    </div>
  );
}
