"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { startTransition, Suspense, use, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronsUpDown, ExternalLink, LogOut, Search } from "lucide-react";
import { signOut } from "@/app/admin/actions";
import { Avatar, AvatarFallback } from "@/components/shadcn/avatar";
import { Button } from "@/components/shadcn/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/shadcn/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/shadcn/sidebar";
import { Skeleton } from "@/components/shadcn/skeleton";
import { Toaster } from "@/components/shadcn/sonner";
import { TooltipProvider } from "@/components/shadcn/tooltip";
import { paths } from "@/content/staff";
import type { Role } from "@/lib/backend/types";
import type { Activity } from "@/lib/admin/types";
import { areaGroups, areas, common, roles, ui } from "@/messages/staff";
import { Alerts } from "./Alerts";
import { BottomBar } from "./BottomBar";
import { allowed, icons, isCurrent, type Person } from "./menu";

/** The frame around every screen, from shadcn's dashboard-01: side menu, top bar and content. Phones have a bottom bar instead of the side menu. */
export function Shell({
  person,
  unread,
  alerts,
  menuOpen,
  children,
}: {
  person: Person;
  unread: Promise<number>;
  alerts: Promise<Activity[]>;
  /** Whether the side menu shows its labels, as this person left it. */
  menuOpen: boolean;
  children: ReactNode;
}) {
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={menuOpen} style={{ "--sidebar-width": "17rem" } as CSSProperties}>
        <AppSidebar person={person} unread={unread} />
        <SidebarInset className="min-w-0">
          <TopBar role={person.role} alerts={alerts} />
          <div className="mx-auto w-full max-w-[1400px] flex-1 pb-(--bar)">{children}</div>
        </SidebarInset>
        <BottomBar person={person} unread={unread} />
      </SidebarProvider>
      <Toaster position="bottom-right" offset={toastGap("1.5rem")} mobileOffset={toastGap("1rem")} />
    </TooltipProvider>
  );
}

/** Messages stay above the bottom bar. */
const toastGap = (side: string) => ({ bottom: `calc(var(--bar) + ${side})`, left: side, right: side });

function AppSidebar({ person, unread }: { person: Person; unread: Promise<number> }) {
  const path = usePathname();
  const { isMobile } = useSidebar();
  const groups = Map.groupBy(allowed(person.role), (area) => area.group);
  if (isMobile) return null;
  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="flex-row items-center justify-between gap-2 pt-4 pr-3 pb-3 pl-4 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:px-2">
        {/* Minimised, the box is as wide as the symbol, which hides the name beside it. */}
        <Link
          href={paths.overview}
          aria-label={ui.workspace}
          className="h-12 shrink-0 overflow-hidden rounded-lg group-data-[collapsible=icon]:size-10"
        >
          <Image
            src="/bidayate.svg"
            width={674}
            height={256}
            alt=""
            className="h-full w-auto max-w-none"
            unoptimized
            priority
          />
        </Link>
        <SidebarTrigger aria-label={common.toggleMenu} title={common.toggleMenu} className="size-10" />
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label={ui.workspace}>
          {[...groups].map(([group, items]) => (
            <SidebarGroup key={group}>
              <SidebarGroupLabel>{areaGroups[group]}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map(({ id }) => {
                    const Glyph = icons[id],
                      current = isCurrent(id, path);
                    return (
                      <SidebarMenuItem key={id}>
                        <SidebarMenuButton
                          asChild
                          isActive={current}
                          tooltip={areas[id]}
                          className="h-10 rounded-lg px-3"
                        >
                          <Link href={paths[id]} aria-current={current ? "page" : undefined}>
                            <Glyph aria-hidden />
                            <span className="group-data-[collapsible=icon]:sr-only">{areas[id]}</span>
                          </Link>
                        </SidebarMenuButton>
                        {id === "inbox" && (
                          <Suspense>
                            <Unread count={unread} />
                          </Suspense>
                        )}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" aria-label={ui.account}>
                  <Avatar>
                    <AvatarFallback className="bg-primary text-primary-foreground uppercase">
                      {person.email.slice(0, 1)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-medium">{roles[person.role]}</span>
                    <span className="truncate text-xs text-muted-foreground">{person.email}</span>
                  </span>
                  <ChevronsUpDown aria-hidden className="group-data-[collapsible=icon]:hidden" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                align="start"
                className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
              >
                <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
                  {person.email}
                </DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => startTransition(() => signOut())}>
                  <LogOut aria-hidden />
                  {ui.signOut}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

/** The number of new requests beside the menu entry, or a dot when the menu is minimised. */
function Unread({ count }: { count: Promise<number> }) {
  const unread = use(count);
  if (!unread) return null;
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute top-2 right-2 hidden size-2 rounded-full bg-red group-data-[collapsible=icon]:block"
      />
      <SidebarMenuBadge className="top-1/2! right-2 -translate-y-1/2 rounded-full bg-red text-background peer-hover/menu-button:text-background peer-data-[active=true]/menu-button:text-background">
        {unread}
      </SidebarMenuBadge>
    </>
  );
}

function TopBar({ role, alerts }: { role: Role; alerts: Promise<Activity[]> }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((shown) => !shown);
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
  return (
    <div className="flex items-center gap-2 px-4 pt-4 lg:px-8">
      <Link href={paths.overview} aria-label={ui.workspace} className="h-11 shrink-0 md:hidden">
        <Image src="/bidayate.svg" width={674} height={256} alt="" className="h-full w-auto" unoptimized priority />
      </Link>
      <Button
        variant="outline"
        className="justify-start text-muted-foreground max-md:ml-auto max-md:size-11 max-md:p-0 max-md:justify-center md:w-64"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => setOpen(true)}
      >
        <Search aria-hidden />
        <span className="max-md:sr-only">{common.jump}</span>
        <kbd className="ml-auto font-sans text-xs max-md:hidden">⌘K</kbd>
      </Button>
      <div className="md:ml-auto">
        <Suspense fallback={<Skeleton className="size-11 rounded-full" />}>
          <Alerts items={alerts} />
        </Suspense>
      </div>
      <Button variant="secondary" asChild className="max-md:hidden">
        <Link href={paths.home} target="_blank">
          <ExternalLink aria-hidden />
          {common.website}
        </Link>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title={common.jump} description={common.jumpLead}>
        <CommandInput placeholder={common.jumpLead} />
        <CommandList>
          <CommandEmpty>{common.jumpEmpty}</CommandEmpty>
          <CommandGroup>
            {allowed(role).map(({ id }) => {
              const Glyph = icons[id];
              return (
                <CommandItem
                  key={id}
                  onSelect={() => {
                    setOpen(false);
                    router.push(paths[id]);
                  }}
                >
                  <Glyph aria-hidden />
                  {areas[id]}
                </CommandItem>
              );
            })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
