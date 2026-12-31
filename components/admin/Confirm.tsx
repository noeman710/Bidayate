"use client";

import { startTransition, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/shadcn/alert-dialog";
import { ui } from "@/messages/staff";

/** Asks before doing something that can't be undone. `trigger` is the button that opens it. */
export function Confirm({
  trigger,
  title,
  lead,
  onConfirm,
}: {
  trigger: ReactNode;
  title: string;
  lead: ReactNode;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{lead}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{ui.cancel}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => startTransition(onConfirm)}>
            {ui.confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
