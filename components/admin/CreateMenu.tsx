"use client";

import Link from "next/link";
import { ChevronDown, CircleHelp, ListChecks, Newspaper, Plus, UserPlus, type LucideIcon } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { createActions, type CreateAction } from "@/content/staff";
import type { Role } from "@/lib/backend/types";
import { creating } from "@/messages/staff";
import { ToneIcon, type Tone } from "./Page";

const looks: Record<CreateAction, { tone: Tone; Glyph: LucideIcon }> = {
  article: { tone: "blue", Glyph: Newspaper },
  question: { tone: "green", Glyph: CircleHelp },
  checklist: { tone: "orange", Glyph: ListChecks },
  admin: { tone: "yellow", Glyph: UserPlus },
};

/** The main button of the overview: everything this person can create. */
export function CreateMenu({ role }: { role: Role }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button>
          <Plus aria-hidden />
          {creating.button}
          <ChevronDown aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" collisionPadding={16} className="w-80 max-w-[calc(100vw-2rem)] p-2">
        {createActions
          .filter(({ superOnly }) => !superOnly || role === "super")
          .map(({ id, href }) => {
            const { tone, Glyph } = looks[id];
            return (
              <DropdownMenuItem key={id} asChild className="gap-3 rounded-xl p-2.5">
                <Link href={href}>
                  <ToneIcon tone={tone}>
                    <Glyph />
                  </ToneIcon>
                  <span className="grid">
                    <span className="font-medium">{creating.actions[id].title}</span>
                    <span className="text-sm text-muted-foreground">{creating.actions[id].lead}</span>
                  </span>
                </Link>
              </DropdownMenuItem>
            );
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
