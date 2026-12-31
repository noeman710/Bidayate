"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
import { Button } from "@/components/shadcn/button";
import { ui } from "@/messages/staff";

/** A form's button. It waits, and says so, while the form is being sent. */
export function Submit({ busy = ui.pending, children, ...props }: ComponentProps<typeof Button> & { busy?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" {...props} disabled={pending || props.disabled} aria-live="polite">
      {pending ? busy : children}
    </Button>
  );
}
