"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { languages, prefix, type Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { Icon } from "../ui/Icon";
import { Trigger } from "../ui/Button";
import { OptionCheck, tick } from "../ui/Select";
import { useNavigation, useOverlay } from "./Overlays";

const order: Locale[] = ["en", "fr", "es", "ar"];

/** Public query keys that survive a language change. */
const carried = ["q", "topic", "role", "stage", "page", "answer"];

function context() {
  const source = new URLSearchParams(location.search);
  const kept = new URLSearchParams();
  for (const key of carried) {
    const value = source.get(key);
    if (value) kept.set(key, value);
  }
  return (kept.size ? `?${kept}` : "") + location.hash;
}

export function LanguageSwitcher({
  l,
  place = "header",
  onSelect,
}: {
  l: Locale;
  place?: "header" | "footer" | "drawer";
  /** Handles the choice locally instead of navigating. Used by the component preview. */
  onSelect?: (next: Locale) => void;
}) {
  const router = useRouter();
  const path = usePathname();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const switching = useRef(false);
  const shared = useOverlay(place === "footer" ? "footer-language" : "language");
  const { set } = useNavigation();
  const [local, setLocal] = useState(false);
  const inline = place === "drawer";
  const own = inline || !!onSelect;
  const open = own ? local : shared.open;
  const toggle = own ? setLocal : shared.onOpenChange;
  const target = (next: Locale) => prefix(next) + path.slice(prefix(l).length) || "/";

  useEffect(() => {
    if (!open || inline) return;
    const outside = (event: Event) => {
      if (root.current?.contains(event.target as Node)) return;
      if (onSelect) setLocal(false);
      else set((current) => (current === (place === "footer" ? "footer-language" : "language") ? null : current));
    };
    document.addEventListener("click", outside);
    return () => document.removeEventListener("click", outside);
  }, [open, inline, place, set, onSelect]);

  function dismiss() {
    toggle(false);
    trigger.current?.focus({ preventScroll: place === "header" });
  }

  return (
    <div
      ref={root}
      className="languages"
      data-place={place}
      onKeyDown={(event) => {
        if (open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
          event.preventDefault();
          const links = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-locale]")];
          const at = links.indexOf(document.activeElement as HTMLElement);
          const step = event.key === "ArrowDown" ? 1 : -1;
          links[at < 0 ? (step > 0 ? 0 : links.length - 1) : (at + step + links.length) % links.length]?.focus();
          return;
        }
        if (event.key !== "Escape" || !open) return;
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      }}
      onBlur={(event) => {
        if (!inline && open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) toggle(false);
      }}
    >
      <Trigger
        ref={trigger}
        className="language"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${text(l, "language")}: ${languages[l]}`}
        onClick={(event) => {
          // Safari leaves focus elsewhere after a click, and Escape and the arrow keys need it here.
          event.currentTarget.focus({ preventScroll: true });
          toggle(!open);
        }}
      >
        <Icon name="globe" size={18} />
        <bdi lang={l} dir={l === "ar" ? "rtl" : "ltr"}>
          {languages[l]}
        </bdi>
        {place === "footer" && <Icon name="down" size={16} />}
        {inline && <Icon name={open ? "minus" : "plus"} size={20} />}
      </Trigger>
      <div
        id={id}
        className={inline ? "disclosure" : "submenu-anchor"}
        data-state={open ? "open" : "closed"}
        inert={!open}
      >
        <div className="popover language-panel" data-lenis-prevent>
          <ul aria-label={text(l, "language")}>
            {order.map((next) => (
              <li key={next}>
                <Link
                  href={target(next)}
                  hrefLang={next}
                  scroll={false}
                  prefetch={false}
                  data-locale={next}
                  aria-current={next === l ? "true" : undefined}
                  className="option"
                  data-state={next === l ? "checked" : "unchecked"}
                  onNavigate={(event) => {
                    event.preventDefault();
                    if (next === l) return dismiss();
                    if (onSelect) {
                      dismiss();
                      return onSelect(next);
                    }
                    if (switching.current) return;
                    switching.current = true;
                    toggle(false);
                    router.push(target(next) + context(), { scroll: false });
                  }}
                >
                  <span className="option-label">
                    <span lang={next} dir={next === "ar" ? "rtl" : "ltr"}>
                      {languages[next]}
                    </span>
                  </span>
                  <OptionCheck>{next === l && tick}</OptionCheck>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
