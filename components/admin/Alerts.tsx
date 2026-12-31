"use client";

import Link from "next/link";
import { use } from "react";
import { Bell, CircleCheck, Clock, Inbox, MailOpen, PenLine, UserPlus, type LucideIcon } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { overviewLimit, paths } from "@/content/staff";
import type { Activity } from "@/lib/admin/types";
import { common, fill, panel } from "@/messages/staff";
import { Nothing } from "./Nothing";
import { ToneIcon, type Tone } from "./Page";

const kinds: Record<Activity["kind"], { tone: Tone; Glyph: LucideIcon }> = {
  urgent: { tone: "red", Glyph: Clock },
  request: { tone: "orange", Glyph: Inbox },
  read: { tone: "blue", Glyph: MailOpen },
  draft: { tone: "yellow", Glyph: PenLine },
  invited: { tone: "yellow", Glyph: UserPlus },
  published: { tone: "green", Glyph: CircleCheck },
};

/** One line of the activity list or the notifications. */
export function ActivityLine({ item }: { item: Activity }) {
  const { tone, Glyph } = kinds[item.kind];
  return (
    <>
      <ToneIcon tone={tone}>
        <Glyph />
      </ToneIcon>
      <span className="grid min-w-0 flex-1">
        <bdi className="truncate font-medium">{item.title}</bdi>
        <bdi className="truncate text-sm text-muted-foreground">{item.detail}</bdi>
      </span>
      {item.date && (
        <time dateTime={item.at} className="shrink-0 text-xs text-muted-foreground">
          {item.date.replace(/ \d{4}$/, "")}
        </time>
      )}
    </>
  );
}

/** The bell in the top bar. */
export function Alerts({ items: promise }: { items: Promise<Activity[]> }) {
  const items = use(promise);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={items.length ? fill(common.alertsCount, { count: items.length }) : common.alerts}
        >
          <Bell aria-hidden />
          {items.length > 0 && (
            <span className="absolute top-1 right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-red px-1 text-[0.6875rem] font-medium text-background">
              {items.length}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" collisionPadding={16} className="w-96 max-w-[calc(100vw-2rem)] p-2">
        <DropdownMenuLabel className="text-base font-medium">{common.alerts}</DropdownMenuLabel>
        {items.length ? (
          <>
            {items.slice(0, overviewLimit).map((item) => (
              <DropdownMenuItem key={item.id} asChild className="gap-3 rounded-xl p-2.5">
                <Link href={item.href}>
                  <ActivityLine item={item} />
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem asChild className="justify-center rounded-xl p-2.5 font-medium">
              <Link href={paths.inbox}>{panel.overview.all}</Link>
            </DropdownMenuItem>
          </>
        ) : (
          <Nothing small icons={[CircleCheck]} tone="green" title={common.alertsEmpty} lead={common.alertsEmptyLead} />
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
