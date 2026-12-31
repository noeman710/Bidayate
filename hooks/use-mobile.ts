import { useSyncExternalStore } from "react";

/** Matches Tailwind's `md`, where the sidebar turns into a drawer. */
const query = "(max-width: 767px)";
const subscribe = (changed: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", changed);
  return () => media.removeEventListener("change", changed);
};

export const useIsMobile = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
