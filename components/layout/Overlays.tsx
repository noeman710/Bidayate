"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";

type Overlay = "menu" | "language" | "footer-language" | "crumb" | number | null;
const Navigation = createContext<{
  active: Overlay;
  set: Dispatch<SetStateAction<Overlay>>;
}>({ active: null, set: () => {} });

export function Overlays({ children }: { children: ReactNode }) {
  const [active, set] = useState<Overlay>(null);
  return <Navigation.Provider value={{ active, set }}>{children}</Navigation.Provider>;
}

export function useOverlay(id: Exclude<Overlay, null>) {
  const { active, set } = useContext(Navigation);
  return {
    open: active === id,
    onOpenChange: (value: boolean) => {
      if (value) set(id);
      // Dismissal can arrive after a different trigger has already opened.
      else set((current) => (current === id ? null : current));
    },
  };
}

export function useNavigation() {
  return useContext(Navigation);
}

export function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
