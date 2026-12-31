"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { startTransition, Suspense, use, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronRight, Ellipsis, ExternalLink, LogOut, type LucideIcon } from "lucide-react";
import { signOut } from "@/app/admin/actions";
import { Avatar, AvatarFallback } from "@/components/shadcn/avatar";
import { Button } from "@/components/shadcn/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/shadcn/sheet";
import { paths } from "@/content/staff";
import { areas, common, roles, ui } from "@/messages/staff";
import { cn } from "cn";
import { allowed, icons, isCurrent, type Person } from "./menu";

const tab =
  "relative flex h-full w-full flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted-foreground outline-none transition-[color,scale] focus-visible:ring-[3px] focus-visible:ring-ring active:scale-95 data-[current=true]:text-foreground";

/**
 * The menu on phones, like the tab bar of an app. Areas marked `tab` in content/staff.ts have their own
 * place; the others, the account and the website are behind "More".
 */
export function BottomBar({ person, unread }: { person: Person; unread: Promise<number> }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const all = allowed(person.role),
    tabs = all.filter((area) => area.tab),
    rest = all.filter((area) => !area.tab);
  const active = tabs.findIndex(({ id }) => isCurrent(id, path)),
    inRest = active < 0;
  return (
    <nav
      aria-label={ui.workspace}
      data-bottom-bar
      className="fixed inset-x-0 bottom-0 z-40 rounded-t-2xl bg-background px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_color-mix(in_srgb,var(--ink)_10%,transparent)] md:hidden"
      style={{ "--tabs": tabs.length + 1, "--active": inRest ? tabs.length : active } as CSSProperties}
    >
      <ul className="relative grid h-(--bar-size) grid-cols-[repeat(var(--tabs),minmax(0,1fr))]">
        <li
          aria-hidden
          className="absolute inset-y-0 left-0 w-[calc(100%/var(--tabs))] translate-x-[calc(var(--active)*100%)] px-0.5 py-1.5 transition-transform duration-(--t-expand) ease-(--ease-menu)"
        >
          <span className="block h-full rounded-xl bg-accent" />
        </li>
        {tabs.map(({ id }, i) => (
          <li key={id} className="px-0.5 py-1.5">
            <Link
              href={paths[id]}
              aria-current={i === active ? "page" : undefined}
              data-current={i === active}
              className={tab}
            >
              <Glyph of={icons[id]}>
                {id === "inbox" && (
                  <Suspense>
                    <Count of={unread} />
                  </Suspense>
                )}
              </Glyph>
              {areas[id]}
            </Link>
          </li>
        ))}
        <li className="px-0.5 py-1.5">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className={tab} data-current={inRest}>
              <Glyph of={Ellipsis} />
              {common.moreMenu}
            </SheetTrigger>
            <SheetContent
              side="bottom"
              className="max-h-[85dvh] gap-3 overflow-y-auto rounded-t-2xl border-0 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
            >
              <SheetHeader className="px-0 pb-0">
                <SheetTitle className="text-xl">{common.moreMenu}</SheetTitle>
                <SheetDescription className="sr-only">{common.moreLead}</SheetDescription>
              </SheetHeader>
              <ul className="overflow-hidden rounded-2xl bg-card p-1.5">
                {rest.map(({ id }) => {
                  const current = isCurrent(id, path);
                  return (
                    <li key={id}>
                      <Row of={icons[id]} current={current}>
                        <Link
                          href={paths[id]}
                          aria-current={current ? "page" : undefined}
                          onClick={() => setOpen(false)}
                        >
                          {areas[id]}
                        </Link>
                      </Row>
                    </li>
                  );
                })}
                <li>
                  <Row of={ExternalLink}>
                    <Link href={paths.home} target="_blank" onClick={() => setOpen(false)}>
                      {common.website}
                    </Link>
                  </Row>
                </li>
              </ul>
              <div className="flex items-center gap-3 rounded-2xl bg-card p-4">
                <Avatar>
                  <AvatarFallback className="bg-primary text-primary-foreground uppercase">
                    {person.email.slice(0, 1)}
                  </AvatarFallback>
                </Avatar>
                <span className="grid min-w-0 flex-1 text-sm leading-tight">
                  <span className="truncate font-medium">{roles[person.role]}</span>
                  <span className="truncate text-xs text-muted-foreground">{person.email}</span>
                </span>
                <Button variant="secondary" onClick={() => startTransition(() => signOut())}>
                  <LogOut aria-hidden />
                  {ui.signOut}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </li>
      </ul>
    </nav>
  );
}

const Glyph = ({ of: Icon, children }: { of: LucideIcon; children?: ReactNode }) => (
  <span className="relative">
    <Icon aria-hidden className="size-5" />
    {children}
  </span>
);

/** One line of "More". The link inside covers the whole line. */
const Row = ({ of: Icon, current, children }: { of: LucideIcon; current?: boolean; children: ReactNode }) => (
  <span
    className={cn(
      "relative flex min-h-12 items-center gap-3 rounded-xl px-3 font-medium active:bg-accent [&_a]:flex-1 [&_a]:outline-none [&_a]:after:absolute [&_a]:after:inset-0 [&_a]:after:rounded-xl [&_a]:focus-visible:after:ring-[3px] [&_a]:focus-visible:after:ring-ring",
      current && "bg-accent",
    )}
  >
    <Icon aria-hidden className="size-5" />
    {children}
    <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
  </span>
);

function Count({ of }: { of: Promise<number> }) {
  const count = use(of);
  if (!count) return null;
  return (
    <span className="absolute -top-1.5 left-3 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-red px-1 text-[11px] leading-none font-semibold text-background tabular-nums">
      {count}
    </span>
  );
}
