import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import type { StaffArea } from "@/content/staff";
import { areas, leads, notices, type NoticeKey } from "@/messages/staff";
import { cn } from "cn";

/** The title, description and main action at the top of every screen. */
export function Page({
  area,
  title,
  lead,
  back,
  action,
  notice,
  children,
}: {
  area: StaffArea;
  title?: string;
  lead?: string;
  back?: { href: string; label: string };
  action?: ReactNode;
  notice?: string | string[];
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          {back && (
            <Button variant="link" className="h-auto p-0 has-[>svg]:px-0" asChild>
              <Link href={back.href}>
                <ArrowLeft aria-hidden />
                {back.label}
              </Link>
            </Button>
          )}
          <h1 className="text-3xl font-medium text-balance lg:text-4xl" dir="auto">
            {title ?? areas[area]}
          </h1>
          {(lead || !title) && <p className="max-w-prose text-muted-foreground">{lead ?? leads[area]}</p>}
        </div>
        {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
      </header>
      <Feedback notice={notice} />
      {children}
    </div>
  );
}

/** The result of an action, passed on as `?notice=`. */
export function Feedback({ notice }: { notice?: string | string[] }) {
  if (typeof notice !== "string" || !Object.hasOwn(notices, notice)) return null;
  const { tone, text } = notices[notice as NoticeKey];
  return <Message tone={tone}>{text}</Message>;
}

export function Message({
  tone = "success",
  children,
}: {
  tone?: "success" | "error" | "notice";
  children: ReactNode;
}) {
  const error = tone === "error";
  return (
    <p
      role={error ? "alert" : "status"}
      className={cn(
        "rounded-xl px-4 py-3 text-sm font-medium",
        error ? tones.red : tone === "notice" ? tones.yellow : tones.green,
      )}
    >
      {children}
    </p>
  );
}

const tones = {
  red: "bg-red-soft text-red-ink",
  orange: "bg-orange-soft text-orange-ink",
  yellow: "bg-yellow-soft text-yellow-ink",
  green: "bg-green-soft text-green-ink",
  blue: "bg-blue-soft text-blue-ink",
  sky: "bg-accent text-accent-foreground",
  quiet: "bg-muted text-muted-foreground",
};
export type Tone = keyof typeof tones;

/** A coloured label. The dot repeats the colour at full strength. */
export const Status = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <Badge className={cn("gap-1.5", tones[tone])}>
    <span aria-hidden className="size-1.5 rounded-full bg-current" />
    {children}
  </Badge>
);

/** The same colours around an icon. */
export const ToneIcon = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span
    aria-hidden
    className={cn(
      "grid size-9 shrink-0 place-items-center rounded-full [&>svg]:size-4 [&>svg]:text-current!",
      tones[tone],
    )}
  >
    {children}
  </span>
);
