"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import type { Intent } from "@/content/registry";
import type { Locale } from "@/content/routes";
import { startConsultation } from "./Actions";

type Props = ComponentProps<typeof Link> & { l: Locale; intent?: Intent; onSelect?: () => void };

/** A link on the service dial. With `onSelect` a click selects the item instead of opening it. */
export function DialLink({ l, intent, onSelect, className = "", ...props }: Props) {
  return (
    <Link
      {...props}
      className={`dial-link ${className}`}
      draggable={false}
      onClick={(event) => {
        if (onSelect) {
          event.preventDefault();
          onSelect();
        }
      }}
      onNavigate={() => {
        if (intent) startConsultation(l, intent);
      }}
    />
  );
}
