"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type { ProcessItem } from "@/content/process";
import { seconds } from "@/lib/motion";

gsap.registerPlugin(useGSAP);

const open = "inset(0% 0% 0% 0%)";
/** Scrolling down reveals from below; scrolling up reveals from above. */
const closed = (down: boolean) => (down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)");

function createStage(stage: HTMLElement, initial: number) {
  const layers = [...stage.children] as HTMLElement[];
  const images = layers.map((layer) => layer.querySelector("img")!);
  let shown = initial,
    wanted = initial,
    depth = 1,
    live = true;
  let running: gsap.core.Timeline | null = null;

  const settle = () => {
    running?.kill();
    running = null;
    layers.forEach((layer, i) =>
      gsap.set(layer, { autoAlpha: i === shown ? 1 : 0, clipPath: open, zIndex: i === shown ? depth : 0 }),
    );
    gsap.set(images, { scale: 1 });
  };
  settle();

  const reveal = (next: number) => {
    const previous = shown,
      down = next > previous;
    const duration = seconds("process"),
      ease = "power2.inOut";
    // An interrupted change keeps what is on screen beneath the new photograph.
    running?.kill();
    if (Number(gsap.getProperty(layers[next], "opacity")) > 0) {
      // Returning to a layer that is still underneath: uncover it again.
      const top = layers[previous];
      shown = next;
      gsap.set(layers[next], { autoAlpha: 1, clipPath: open, zIndex: ++depth });
      gsap.set(top, { zIndex: ++depth });
      running = gsap
        .timeline({ onComplete: settle })
        .to(top, { clipPath: closed(!down), duration: duration * 0.8, ease }, 0)
        .to(top, { opacity: 0.5, duration: duration * 0.8, ease }, 0)
        .to(images[next], { scale: 1, duration: duration * 0.8, ease }, 0);
      return;
    }
    shown = next;
    gsap.set(layers[next], { autoAlpha: 0.4, clipPath: closed(down), zIndex: ++depth });
    running = gsap
      .timeline({ onComplete: settle })
      .to(layers[next], { clipPath: open, duration, ease }, 0)
      .to(layers[next], { opacity: 1, duration: duration * 0.85, ease: "power1.inOut" }, 0)
      .fromTo(images[next], { scale: 1.04 }, { scale: 1, duration, ease }, 0);
  };

  return {
    show(next: number) {
      wanted = next;
      if (next === shown) return;
      const img = images[next];
      if (img.complete && img.naturalWidth) {
        reveal(next);
        return;
      }
      // The current photograph stays until the next one can be painted.
      img.loading = "eager";
      img.decode().then(
        () => {
          if (live && wanted === next && shown !== next) reveal(next);
        },
        () => {},
      );
    },
    destroy() {
      live = false;
      running?.kill();
      gsap.set([...layers, ...images], { clearProps: "opacity,visibility,clipPath,zIndex,transform" });
    },
  };
}

/** A fixed frame in which one photograph gives way to the next. */
export function ProcessImageTransition({ steps, active }: { steps: ProcessItem[]; active: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<ReturnType<typeof createStage> | null>(null);
  const [near, setNear] = useState(false);

  useGSAP(
    () => {
      stage.current = createStage(ref.current!, 0);
      return () => {
        stage.current?.destroy();
        stage.current = null;
      };
    },
    { scope: ref },
  );

  useEffect(() => {
    stage.current?.show(active);
  }, [active]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "1200px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="process-stage">
      {steps.map((step, i) => (
        <div
          key={step.id}
          className="process-layer"
          data-active={i === active || undefined}
          aria-hidden={i !== active || undefined}
        >
          <Image
            src={step.image}
            alt={step.alt}
            fill
            sizes="(max-width: 2000px) 50vw, 960px"
            loading={near ? "eager" : "lazy"}
            style={{ objectPosition: step.focus }}
          />
        </div>
      ))}
    </div>
  );
}
