"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { offset } from "@/lib/dial";
import type { DialService } from "./types";

const sizes = "(max-width: 767px) 640px, 1400px";

/** Two copies of each photograph: one slides, one turns inside the dial's circle. */
export function ServiceDialMedia({ services, active }: { services: DialService[]; active: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set([0]));

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  // Neighbours load ahead of time and stay loaded.
  if (near) {
    const wanted = services
      .map((_, i) => i)
      .filter((i) => !loaded.has(i) && Math.abs(offset(i, active, services.length)) <= 3);
    if (wanted.length) setLoaded(new Set([...loaded, ...wanted]));
  }

  const layers = (copy: boolean) =>
    services.map((s, i) => (
      <div
        key={s.id}
        className="dial-layer"
        data-active={i === active || undefined}
        aria-hidden={copy || i !== active || undefined}
      >
        <Image
          src={s.image.src}
          alt={copy ? "" : s.alt}
          fill
          sizes={sizes}
          draggable={false}
          loading={near && loaded.has(i) ? "eager" : "lazy"}
          style={{ objectPosition: s.image.focus }}
        />
      </div>
    ));
  return (
    <div ref={ref} className="dial-media">
      {layers(false)}
      <div className="dial-disc" aria-hidden="true">
        {layers(true)}
      </div>
    </div>
  );
}
