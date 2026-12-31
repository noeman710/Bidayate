import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/shadcn/empty";
import { cn } from "cn";
import { ToneIcon, type Tone } from "./Page";

/**
 * Shown wherever a list, chart or search has nothing in it: what is missing, why, and what to do next.
 * From shadcn/ui's Empty, with the fanned icons of Serafim's Empty State (see docs/credits.md).
 */
export function Nothing({
  icons: [Main, ...sides],
  tone = "sky",
  title,
  lead,
  small = false,
  children,
}: {
  /** The main icon, then the ones shown at its left and right. */
  icons: readonly [LucideIcon, LucideIcon?, LucideIcon?];
  tone?: Tone;
  title: string;
  lead?: string;
  /** For a card or a menu instead of a whole screen. */
  small?: boolean;
  /** The next step, usually a button. */
  children?: ReactNode;
}) {
  return (
    <Empty
      data-nothing
      className={cn("group w-full rounded-2xl bg-card", small ? "gap-4 p-4 md:p-6" : "py-16 md:py-20")}
    >
      <EmptyHeader>
        <EmptyMedia aria-hidden className={cn("relative", small ? "mb-1" : "mb-4")}>
          {sides.map(
            (Side, i) =>
              Side && (
                <span
                  key={i}
                  className={cn(
                    "absolute top-1 grid size-12 place-items-center rounded-xl bg-background text-muted-foreground shadow-sm transition-transform duration-300",
                    i
                      ? "translate-x-13 rotate-10 group-hover:translate-x-15 group-hover:rotate-14"
                      : "-translate-x-13 -rotate-10 group-hover:-translate-x-15 group-hover:-rotate-14",
                  )}
                >
                  <Side className="size-5" />
                </span>
              ),
          )}
          {small ? (
            <ToneIcon tone={tone}>
              <Main />
            </ToneIcon>
          ) : (
            <span className="relative grid size-14 place-items-center rounded-2xl bg-background shadow-md transition-transform duration-300 group-hover:-translate-y-1">
              <ToneIcon tone={tone}>
                <Main />
              </ToneIcon>
            </span>
          )}
        </EmptyMedia>
        <EmptyTitle className={small ? "text-base" : "text-xl"}>{title}</EmptyTitle>
        {lead && <EmptyDescription>{lead}</EmptyDescription>}
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  );
}
