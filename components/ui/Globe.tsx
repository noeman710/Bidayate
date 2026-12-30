"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const GlobeCanvas = dynamic(() => import("./GlobeCanvas"), { ssr: false });
const drawable = () => Boolean(document.createElement("canvas").getContext("webgl2"));

export type GlobeProps = {
  /** Two-letter code of the country to turn to. */
  to?: string;
  /** Called with a country code when someone clicks it on the globe. */
  onPick?: (code: string) => void;
};

/** A light globe that turns to a country and draws the way there from the office. The library loads only when the globe comes near the screen. Decorative: the page names the same places. */
export function Globe(props: GlobeProps) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  const [visible, setVisible] = useState(false);
  const [wanted, setWanted] = useState(false);
  useEffect(() => {
    const element = box.current!;
    const resize = new ResizeObserver(() => setSize(Math.round(Math.min(element.clientWidth, element.clientHeight))));
    const watch = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting && drawable()) setWanted(true);
      },
      { rootMargin: "300px" },
    );
    resize.observe(element);
    watch.observe(element);
    return () => {
      resize.disconnect();
      watch.disconnect();
    };
  }, []);
  return (
    <div ref={box} className="world" aria-hidden="true">
      {wanted && size > 0 && <GlobeCanvas {...props} size={size} running={visible} />}
    </div>
  );
}
