"use client";
import { brand } from "@/content/site";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { usePathname } from "next/navigation";
import { routeId, href, navigation, type Locale } from "@/content/routes";
import { menus } from "@/content/navigation";
import { pageTitle as title } from "@/content/registry";
import { duration, intent, media } from "@/lib/motion";
import { arriveHome, goHome, jumpTo } from "@/lib/scroll";
import { text } from "@/messages/site";
import { Icon } from "../ui/Icon";
import { Consult } from "../ui/Actions";
import { Button, IconButton, Trigger } from "../ui/Button";
import { AnimatedTextLink, SkipLink } from "../ui/AnimatedTextLink";
import { PageContainer } from "./Grid";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MegaPanel, MenuStrip, menuLink, type Phase } from "./MegaMenu";
import { useNavigation, useOverlay } from "./Overlays";

/** Always opens the top of Home. `light` is the all-white logo for navy surfaces. */
export function Logo({ l, light = false }: { l: Locale; light?: boolean }) {
  const home = href(l, routeId.home);
  const { set } = useNavigation();
  return (
    <Link
      className="logo"
      href={home}
      aria-label={`${brand} ${title(l, routeId.home)}`}
      onNavigate={(e) => {
        set(null);
        if (location.pathname !== home) return goHome();
        if (!location.search && !location.hash) e.preventDefault();
        jumpTo(0);
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
    >
      <Image src={light ? "/bidayate-light.svg" : "/bidayate.svg"} alt="" width={674} height={256} unoptimized />
    </Link>
  );
}

const mouse = (e: { pointerType: string }) => e.pointerType === "mouse" && window.matchMedia(media.hover).matches;
const current = (path: string, l: Locale, id: number) => (path === href(l, id) ? ("page" as const) : undefined);

/** `shown` outlives `active` while closing; `leaving` is the category being replaced. */
type View = { active: number; shown: number; leaving: number; swapped: boolean };

function Navigation({ l }: { l: Locale }) {
  const nav = useNavigation();
  const setNav = nav.set;
  const active = typeof nav.active === "number" ? nav.active : 0;
  const ref = useRef<HTMLElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const [warm, setWarm] = useState(false);
  const [view, setView] = useState<View>({ active: 0, shown: 0, leaving: 0, swapped: false });
  // Hover state lives outside React so pointer movement never re-renders the header.
  const hover = useRef({ opened: 0, suppressed: 0, pending: 0, openTimer: 0, closeTimer: 0 });

  if (view.active !== active) {
    const still = window.matchMedia(media.reduced).matches;
    const swapped = !!active && !!view.active && !still;
    setView({ active, shown: active || (still ? 0 : view.active), leaving: swapped ? view.active : 0, swapped });
    if (active && !warm) setWarm(true);
  }
  useEffect(() => {
    if (view.leaving) {
      const timer = setTimeout(() => setView((v) => ({ ...v, leaving: 0 })), duration.swap + intent.swapDelay);
      return () => clearTimeout(timer);
    }
    if (!view.active && view.shown) {
      const timer = setTimeout(() => setView((v) => ({ ...v, shown: 0 })), duration.menu);
      return () => clearTimeout(timer);
    }
  }, [view]);

  // The single white surface follows the height of the active panel.
  useLayoutEffect(() => {
    const body = active ? ref.current?.querySelector<HTMLElement>(`#menu-${active} .mega-scroll`) : null;
    if (!body) return;
    const fit = () => shell.current?.style.setProperty("--mega-h", getComputedStyle(body).height);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(body);
    return () => observer.disconnect();
  }, [active]);

  const cancelOpen = useCallback(() => {
    clearTimeout(hover.current.openTimer);
    hover.current.pending = 0;
  }, []);
  const cancelClose = useCallback(() => {
    clearTimeout(hover.current.closeTimer);
  }, []);
  const reset = useCallback(() => {
    cancelOpen();
    cancelClose();
    hover.current.opened = 0;
  }, [cancelOpen, cancelClose]);
  const close = useCallback(() => {
    reset();
    setNav((now) => (typeof now === "number" ? null : now));
  }, [reset, setNav]);
  const keyboardInside = useCallback(
    (id: number) => !!ref.current?.querySelector(`[data-item="${id}"] :focus-visible`),
    [],
  );

  useEffect(() => reset, [reset]);
  const lastPath = useRef(path);
  useEffect(() => {
    if (lastPath.current === path) return;
    lastPath.current = path;
    close();
  }, [path, close]);
  useEffect(() => {
    const state = hover.current;
    if (state.opened !== active) {
      state.opened = 0;
      cancelClose();
    }
    if (!active) return;
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (ref.current?.querySelector(`[data-nav="${active}"]:hover`)) state.suppressed = active;
      if (ref.current?.contains(document.activeElement))
        ref.current.querySelector<HTMLButtonElement>(`[data-nav="${active}"]`)?.focus({ preventScroll: true });
      close();
    };
    document.addEventListener("click", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [active, close, cancelClose]);

  function scheduleClose() {
    const state = hover.current;
    const id = state.opened;
    if (!id) return;
    cancelClose();
    state.closeTimer = window.setTimeout(() => {
      if (state.opened !== id) return;
      state.opened = 0;
      if (keyboardInside(id)) return;
      setNav((now) => (now === id ? null : now));
    }, intent.grace);
  }
  function enter(e: PointerEvent, id: number) {
    if (!mouse(e)) return;
    const state = hover.current;
    setWarm(true);
    if (active === id) return cancelClose();
    if (state.suppressed === id) return;
    if (active && !state.opened && keyboardInside(active)) return;
    cancelOpen();
    state.pending = id;
    state.openTimer = window.setTimeout(
      () => {
        state.pending = 0;
        cancelClose();
        state.opened = id;
        setNav(id);
      },
      active ? intent.swap : intent.hover,
    );
  }
  function leaveTrigger(e: PointerEvent, id: number) {
    if (e.pointerType !== "mouse") return;
    const state = hover.current;
    if (state.suppressed === id) state.suppressed = 0;
    if (state.pending === id) cancelOpen();
  }
  function toggle(id: number) {
    // The click that follows a hover pins the menu open.
    const keep = hover.current.opened === id && active === id;
    reset();
    hover.current.suppressed = 0;
    setNav(active === id && !keep ? null : id);
  }
  const phase = (id: number): Phase =>
    id === active
      ? view.swapped
        ? "swapped"
        : "open"
      : id === view.leaving
        ? "leaving"
        : !active && id === view.shown
          ? "closing"
          : "closed";

  return (
    <nav
      ref={ref}
      aria-label={text(l, "menu")}
      onBlur={(e) => {
        if (!active || !e.relatedTarget) return;
        if (!e.currentTarget.querySelector(`[data-item="${active}"]`)?.contains(e.relatedTarget)) close();
      }}
    >
      <div ref={shell} className="mega-shell" data-state={active ? "open" : "closed"} aria-hidden="true">
        <div>
          <div />
        </div>
      </div>
      <ul className="nav-list">
        {navigation.map((id) => {
          if (!menus[id])
            return (
              <li key={id}>
                <AnimatedTextLink href={href(l, id)} aria-current={current(path, l, id)} onNavigate={close}>
                  {title(l, id)}
                </AnimatedTextLink>
              </li>
            );
          return (
            <li
              key={id}
              data-item={id}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && hover.current.opened === id) cancelClose();
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse" && hover.current.opened === id) scheduleClose();
              }}
            >
              <Trigger
                variant="header"
                data-nav={id}
                data-current={path === href(l, id) || undefined}
                aria-expanded={active === id}
                aria-controls={`menu-${id}`}
                onPointerEnter={(e) => enter(e, id)}
                onPointerLeave={(e) => leaveTrigger(e, id)}
                onFocus={() => setWarm(true)}
                onClick={() => toggle(id)}
              >
                <span>{title(l, id)}</span>
              </Trigger>
              <MegaPanel l={l} menu={menus[id]} phase={phase(id)} warm={warm} path={path} done={close} />
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function DrawerNavigation({ l, done }: { l: Locale; done: () => void }) {
  const [active, expand] = useState(0);
  const path = usePathname();
  const link = (id: number, label = title(l, id), className?: string) => (
    <AnimatedTextLink
      key={id}
      variant="row"
      className={className}
      href={href(l, id)}
      aria-current={current(path, l, id)}
      onNavigate={done}
    >
      {label}
    </AnimatedTextLink>
  );
  return (
    <>
      <nav aria-label={text(l, "menu")}>
        <ul className="nav-list">
          {navigation.map((id) => {
            const menu = menus[id];
            if (!menu) return <li key={id}>{link(id)}</li>;
            const open = active === id;
            return (
              <li key={id} data-item={id}>
                <Trigger
                  data-nav={id}
                  aria-expanded={open}
                  aria-controls={`drawer-${id}`}
                  onClick={() => expand(open ? 0 : id)}
                >
                  <span>{title(l, id)}</span>
                  <Icon name={open ? "minus" : "plus"} size={22} />
                </Trigger>
                <div id={`drawer-${id}`} className="disclosure" data-state={open ? "open" : "closed"} inert={!open}>
                  <div>
                    <div className="submenu-body">
                      {menu.items.map((item) =>
                        item.countryId ? (
                          <AnimatedTextLink
                            key={item.countryId}
                            variant="row"
                            {...menuLink(l, item, done)}
                            aria-current={path === href(l, item.route, item.slug) ? "page" : undefined}
                          />
                        ) : (
                          link(item.route)
                        ),
                      )}
                      {id === routeId.destinations ? (
                        <Button className="overview" href={href(l, id)} onNavigate={done} showArrow>
                          {text(l, menu.overview)}
                        </Button>
                      ) : (
                        link(id, text(l, menu.overview), "overview")
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </nav>
      <MenuStrip l={l} done={done} />
    </>
  );
}

function onScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

export function Header({ l }: { l: Locale }) {
  const scrolled = useSyncExternalStore(
    onScroll,
    () => window.scrollY > 8,
    () => false,
  );
  const menu = useOverlay("menu");
  const { set } = useNavigation();
  const scroll = useRef<number | null>(null);
  useEffect(arriveHome, []);
  const done = () => {
    scroll.current = null;
    set(null);
  };
  return (
    <header className="site-header" data-scrolled={scrolled || undefined}>
      <PageContainer className="mast">
        <SkipLink href="#main">{text(l, "skip")}</SkipLink>
        <Logo l={l} />
        <Navigation l={l} />
        <div className="actions">
          <LanguageSwitcher l={l} />
          <Consult l={l} showArrow />
          <Dialog.Root
            open={menu.open}
            onOpenChange={(open) => {
              if (open) scroll.current = window.scrollY;
              menu.onOpenChange(open);
            }}
          >
            <Dialog.Trigger asChild>
              <IconButton icon="menu" glyph={24} className="mobile-menu" label={text(l, "menu")} />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="veil" />
              <Dialog.Content
                data-lenis-prevent
                className="drawer"
                dir={l === "ar" ? "rtl" : "ltr"}
                aria-describedby={undefined}
                onCloseAutoFocus={(e) => {
                  // Focusing a sticky control would otherwise scroll the page to honour scroll padding.
                  e.preventDefault();
                  document.querySelector<HTMLElement>(".mobile-menu")?.focus({ preventScroll: true });
                  if (scroll.current !== null && window.scrollY !== scroll.current) window.scrollTo(0, scroll.current);
                  scroll.current = null;
                }}
              >
                <div className="row drawer-top">
                  <Dialog.Title>{text(l, "menu")}</Dialog.Title>
                  <Dialog.Close asChild>
                    <IconButton icon="cross" label={text(l, "close")} />
                  </Dialog.Close>
                </div>
                <div className="drawer-body">
                  <DrawerNavigation l={l} done={done} />
                  <div className="drawer-foot">
                    <LanguageSwitcher l={l} place="drawer" />
                    <Consult l={l} showArrow onChoose={done} />
                  </div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </PageContainer>
    </header>
  );
}
