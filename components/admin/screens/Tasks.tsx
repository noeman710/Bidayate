"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/shadcn/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { overviewLimit, taskGroups, type TaskGroup } from "@/content/staff";
import type { Activity } from "@/lib/admin/types";
import { fill, panel } from "@/messages/staff";
import { cn } from "cn";
import { ActivityLine } from "../Alerts";
import { Nothing } from "../Nothing";

const copy = panel.tasks;
const everything = "all";
const groupOf = (item: Activity) =>
  (Object.keys(taskGroups) as TaskGroup[]).find((group) =>
    (taskGroups[group] as readonly Activity["kind"][]).includes(item.kind),
  );

/** What is waiting for someone, most urgent first, each with the button that deals with it. */
export function Tasks({ items }: { items: Activity[] }) {
  const [chosen, setChosen] = useState<string>(everything);
  const [open, setOpen] = useState(false);
  const groups = (Object.keys(taskGroups) as TaskGroup[])
    .map((id) => ({ id, count: items.filter((item) => groupOf(item) === id).length }))
    .filter(({ count }) => count);
  // The chosen group can empty itself while staff work through it.
  const group = groups.some(({ id }) => id === chosen) ? chosen : everything;
  const listed = items.filter((item) => group === everything || groupOf(item) === group);
  const waiting = items.length > 0;
  return (
    // Navy only while something is waiting, so it stands out from every other card.
    <Card
      data-tasks
      className={cn(
        waiting && "bg-primary text-primary-foreground [--muted-foreground:var(--tint)] [--ring:var(--sky)]",
      )}
    >
      <CardHeader className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <CardTitle className="flex items-center gap-2">
            {copy.title}
            {items.length > 0 && (
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-red px-1.5 text-xs font-medium tracking-normal text-background">
                {items.length}
              </span>
            )}
          </CardTitle>
          {waiting && <CardDescription>{copy.lead}</CardDescription>}
        </div>
        {groups.length > 1 && (
          <CardAction className="max-w-full overflow-x-auto">
            <Tabs value={group} onValueChange={setChosen}>
              <TabsList aria-label={copy.filter} className="bg-background/10">
                {[{ id: everything, count: items.length } as const, ...groups].map(({ id, count }) => (
                  <TabsTrigger
                    key={id}
                    value={id}
                    className="text-primary-foreground/80 hover:text-primary-foreground data-[state=active]:bg-background data-[state=active]:text-foreground"
                  >
                    {copy.groups[id]} <span className="opacity-75">{count}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="@container/tasks flex flex-col items-start gap-3">
        {items.length ? (
          <ul className="grid w-full [--muted-foreground:var(--muted)] [--ring:var(--link)] grid-cols-1 gap-2 @3xl/tasks:grid-cols-2">
            {listed.slice(0, open ? undefined : overviewLimit).map((item) => {
              const action = copy.actions[groupOf(item)!];
              return (
                <li
                  key={item.id}
                  className="flex min-w-0 items-center gap-3 rounded-xl bg-background p-3 text-foreground max-sm:[&>time]:hidden"
                >
                  <ActivityLine item={item} />
                  <Button variant="secondary" size="sm" className="shrink-0" asChild>
                    <Link href={item.href} aria-label={`${action}: ${item.title}, ${item.detail}`}>
                      <span className="max-sm:hidden">{action}</span>
                      <ArrowRight aria-hidden />
                    </Link>
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <Nothing small icons={[CircleCheck]} tone="green" title={copy.empty} lead={copy.emptyLead} />
        )}
        {listed.length > overviewLimit && (
          <Button
            variant="link"
            className="h-auto p-0 text-primary-foreground"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? copy.less : fill(copy.more, { count: listed.length })}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
