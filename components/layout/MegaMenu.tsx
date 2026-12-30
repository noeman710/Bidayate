"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import { menus, type Menu, type MenuPhoto, type MenuItem } from "@/content/navigation";
import { countries } from "@/content/destinations";
import { photoSrc } from "@/content/photos";
import { pageTitle } from "@/content/registry";
import { href, type Locale } from "@/content/routes";
import { duration, media } from "@/lib/motion";
import { text } from "@/messages/site";
import { Consult } from "../ui/Actions";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Button } from "../ui/Button";
import { PageContainer, ResponsiveGrid } from "./Grid";

const look = (photo: MenuPhoto) => ({ "--crop": photo.focus, "--shade": photo.tint }) as CSSProperties;
const reduced = () => window.matchMedia(media.reduced).matches;

function Layer({ photo, sizes, layer }: { photo: MenuPhoto; sizes: string; layer?: Ref<HTMLDivElement> }) {
  return (
    <div ref={layer} className="mega-layer" data-photo={photo.name} style={look(photo)}>
      <Image src={photoSrc(photo.name)} alt="" fill sizes={sizes} loading="eager" draggable={false} />
    </div>
  );
}

/**
 * Stacks every photograph of one menu. The next one fades in above the others
 * only after it has decoded, so the frame never flashes.
 */
function Dissolve({ photos, target, instant }: { photos: MenuPhoto[]; target: string; instant: boolean }) {
  const layers = useRef(new Map<string, HTMLDivElement>());
  const stack = useRef<string[]>([target]);
  const running = useRef(new Map<string, Animation>());
  const first = useRef(true);

  useEffect(() => {
    const animations = running.current;
    return () => {
      animations.forEach((a) => a.cancel());
      animations.clear();
    };
  }, []);

  useEffect(() => {
    const layer = (name: string) => layers.current.get(name);
    const paint = (name: string, opacity: number, z: number) => {
      const el = layer(name);
      if (!el) return;
      el.style.opacity = String(opacity);
      el.style.zIndex = String(z);
    };
    const settle = (name: string) => {
      running.current.forEach((a) => a.cancel());
      running.current.clear();
      stack.current = [name];
      layers.current.forEach((el, key) => {
        paint(key, key === name ? 1 : 0, 0);
        el.toggleAttribute("data-shown", key === name);
      });
    };
    if (first.current || instant || reduced()) {
      first.current = false;
      settle(target);
      return;
    }
    if (stack.current.at(-1) === target) return;

    let stale = false;
    const image = layer(target)?.querySelector("img");
    const fade = (name: string, from: number, to: number) => {
      const el = layer(name)!;
      running.current.get(name)?.cancel();
      el.style.opacity = String(to);
      const animation = el.animate([{ opacity: from }, { opacity: to }], {
        duration: duration.dissolve,
        easing: "ease",
      });
      running.current.set(name, animation);
      animation.onfinish = () => {
        running.current.delete(name);
        if (!running.current.size) settle(stack.current.at(-1)!);
      };
    };
    const opacity = (name: string) => Number(getComputedStyle(layer(name)!).opacity);

    image
      ?.decode()
      .then(() => {
        if (stale) return;
        const order = stack.current;
        const at = order.indexOf(target);
        layers.current.forEach((el, key) => el.toggleAttribute("data-shown", key === target));
        if (at >= 0) {
          // Returning to a photograph underneath: lift away the ones above it.
          order.slice(at + 1).forEach((name) => fade(name, opacity(name), 0));
          if (opacity(target) < 1) fade(target, opacity(target), 1);
          stack.current = order.slice(0, at + 1);
        } else {
          const from = running.current.has(target) ? opacity(target) : 0;
          const top = Math.max(...[...layers.current.values()].map((el) => Number(el.style.zIndex) || 0));
          paint(target, from, top + 1);
          stack.current = [...order, target];
          fade(target, from, 1);
        }
      })
      .catch(() => {
        /* Keep the current photograph when the next one fails. */
      });
    return () => {
      stale = true;
    };
  }, [target, instant]);

  return (
    <div className="mega-media" aria-hidden="true">
      {photos.map((photo) => (
        <Layer
          key={photo.name}
          photo={photo}
          sizes="(min-width: 2000px) 1280px, 64vw"
          layer={(el) => {
            if (el) layers.current.set(photo.name, el);
            else layers.current.delete(photo.name);
          }}
        />
      ))}
    </div>
  );
}

export function menuLink(l: Locale, item: MenuItem, done: () => void) {
  const { countryId, route, slug } = item;
  return {
    href: href(l, route, slug),
    children: countryId ? countries(l)[countryId] : pageTitle(l, route),
    onNavigate: done,
  };
}

function FeatureCopy({ l, menu, done }: { l: Locale; menu: Menu; done: () => void }) {
  const { title, caption, action } = menu.feature;
  return (
    <div className="mega-copy">
      <p className="mega-title">{text(l, title)}</p>
      <p className="mega-caption">{text(l, caption)}</p>
      {action.route ? (
        <Button
          className={action.route === menu.id ? "mega-overview" : undefined}
          href={href(l, action.route)}
          variant="inverse"
          onNavigate={done}
        >
          {text(l, action.label!)}
        </Button>
      ) : (
        <Consult l={l} inverse intent={action.intent} label={action.label} onChoose={done} />
      )}
    </div>
  );
}

export type Phase = "open" | "swapped" | "leaving" | "closing" | "closed";

export function MegaPanel({
  l,
  menu,
  phase,
  warm,
  path,
  done,
}: {
  l: Locale;
  menu: Menu;
  phase: Phase;
  warm: boolean;
  path: string;
  done: () => void;
}) {
  const [hovered, setHovered] = useState("");
  const [focused, setFocused] = useState("");
  const open = phase === "open" || phase === "swapped";
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setHovered("");
      setFocused("");
    }
  }
  const fallback = menu.feature.photo.name;
  const photos = [menu.feature.photo, ...menu.items.map((item) => item.photo)].filter(
    (photo, i, all) => all.findIndex((other) => other.name === photo.name) === i,
  );
  const current = (route: number, slug?: string) => (path === href(l, route, slug) ? ("page" as const) : undefined);

  return (
    <div
      id={`menu-${menu.id}`}
      className="mega"
      data-state={open ? "open" : "closed"}
      data-phase={phase}
      inert={!open}
      aria-hidden={open ? undefined : true}
    >
      <div className="mega-clip">
        <div className="mega-scroll" data-lenis-prevent>
          <PageContainer>
            <ResponsiveGrid className="mega-body">
              <div className="mega-side">
                <ul
                  className="mega-links"
                  onPointerLeave={() => setHovered("")}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setFocused("");
                  }}
                >
                  {menu.items.map((item) => (
                    <li key={item.countryId ?? item.route}>
                      <AnimatedTextLink
                        {...menuLink(l, item, done)}
                        aria-current={current(item.route, item.slug)}
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") setHovered(item.photo.name);
                        }}
                        onFocus={(e) => {
                          if (e.currentTarget.matches(":focus-visible")) setFocused(item.photo.name);
                        }}
                      />
                    </li>
                  ))}
                </ul>
                {menu.feature.action.route !== menu.id && (
                  <AnimatedTextLink
                    className="mega-overview"
                    href={href(l, menu.id)}
                    aria-current={current(menu.id)}
                    onNavigate={done}
                  >
                    {text(l, menu.overview)}
                  </AnimatedTextLink>
                )}
              </div>
              <div className="mega-feature">
                {(warm || phase !== "closed") && (
                  <Dissolve photos={photos} target={hovered || focused || fallback} instant={phase === "closed"} />
                )}
                <FeatureCopy l={l} menu={menu} done={done} />
              </div>
            </ResponsiveGrid>
          </PageContainer>
        </div>
      </div>
    </div>
  );
}

/** Horizontally scrolling feature cards beneath the mobile accordion. */
export function MenuStrip({ l, done }: { l: Locale; done: () => void }) {
  return (
    <ul className="mega-strip" aria-label={text(l, "menuHighlights")}>
      {Object.values(menus).map((menu) => (
        <li key={menu.id} className="mega-feature" data-card={menu.id}>
          <div className="mega-media" aria-hidden="true">
            <Layer photo={menu.feature.photo} sizes="320px" />
          </div>
          <FeatureCopy l={l} menu={menu} done={done} />
        </li>
      ))}
    </ul>
  );
}
