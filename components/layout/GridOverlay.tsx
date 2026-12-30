"use client";

import { useEffect, useState } from "react";
import { PageContainer, ResponsiveGrid } from "./Grid";

const key = "bidayate-grid";

/** Development only. Toggle with ?grid=1 or Alt+G. */
export default function GridOverlay() {
  const [on, set] = useState(false);
  useEffect(() => {
    const param = new URLSearchParams(location.search).get("grid");
    if (param !== null) sessionStorage.setItem(key, param === "0" ? "" : "1");
    const frame = requestAnimationFrame(() => set(sessionStorage.getItem(key) === "1"));
    const toggle = (event: KeyboardEvent) => {
      if (!event.altKey || event.code !== "KeyG") return;
      const next = sessionStorage.getItem(key) !== "1";
      sessionStorage.setItem(key, next ? "1" : "");
      set(next);
    };
    window.addEventListener("keydown", toggle);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", toggle);
    };
  }, []);
  if (!on) return null;
  return (
    <div className="grid-overlay" aria-hidden="true" data-grid-overlay>
      <PageContainer>
        <ResponsiveGrid>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} />
          ))}
        </ResponsiveGrid>
      </PageContainer>
    </div>
  );
}
