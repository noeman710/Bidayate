"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { media, seconds } from "@/lib/motion";

gsap.registerPlugin(useGSAP);

const travel = 10;

export function ErrorImage({ src, alt }: { src: string; alt: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const box = frame.current,
        target = layer.current;
      if (!box || !target) return;
      const mm = gsap.matchMedia();
      mm.add(`${media.motion} and ${media.hover}`, () => {
        const timing = { duration: seconds("errorFollow") * 1.4, ease: "power3.out" };
        const x = gsap.quickTo(target, "x", timing);
        const y = gsap.quickTo(target, "y", timing);
        const move = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const r = box.getBoundingClientRect();
          x(-(((event.clientX - r.left) / r.width) * 2 - 1) * travel);
          y(-(((event.clientY - r.top) / r.height) * 2 - 1) * travel);
        };
        const rest = () => {
          x(0);
          y(0);
        };
        box.addEventListener("pointermove", move);
        box.addEventListener("pointerleave", rest);
        return () => {
          box.removeEventListener("pointermove", move);
          box.removeEventListener("pointerleave", rest);
        };
      });
      return () => mm.revert();
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className="error-image">
      <div ref={layer} className="error-image-layer">
        {/* The landscape frame is cropped to a portrait column, so it renders wider than its box. */}
        <Image src={src} alt={alt} fill preload sizes="(max-width: 767px) 100vw, (max-width: 2000px) 80vw, 1600px" />
      </div>
    </div>
  );
}
