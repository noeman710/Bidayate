"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/shadcn/button";
import { FieldError } from "@/components/shadcn/field";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/shadcn/sheet";
import { common } from "@/messages/staff";

type Props<T> = {
  /** The entry being edited. The sheet is open while there is one. */
  item: T | undefined;
  title: (item: T) => string;
  lead?: string;
  onClose: () => void;
  onSave: (item: T) => void;
  /** Whether everything needed is filled in. */
  ready?: (item: T) => boolean;
  children: (draft: T, set: (patch: Partial<T>) => void) => ReactNode;
};

/** A side panel that edits a copy of an entry and hands it back on save. */
export function EditSheet<T extends { id: string }>({ item, onClose, ...props }: Props<T>) {
  return (
    <Sheet open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-xl" {...(props.lead ? {} : { "aria-describedby": undefined })}>
        {item && <Draft key={item.id} item={item} onClose={onClose} {...props} />}
      </SheetContent>
    </Sheet>
  );
}

function Draft<T extends { id: string }>({
  item,
  title,
  lead,
  onClose,
  onSave,
  ready = () => true,
  children,
}: Props<T> & { item: T }) {
  const [draft, setDraft] = useState(item);
  const [refused, setRefused] = useState(false);
  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready(draft)) return setRefused(true);
        onSave(draft);
        onClose();
      }}
    >
      <SheetHeader className="p-6 pr-14">
        <SheetTitle className="text-2xl font-medium text-balance">{title(item)}</SheetTitle>
        {lead && <SheetDescription>{lead}</SheetDescription>}
      </SheetHeader>
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 pb-6">
        {children(draft, (patch) => {
          setRefused(false);
          setDraft({ ...draft, ...patch });
        })}
      </div>
      <SheetFooter className="flex-col gap-3 bg-muted p-6">
        {refused && <FieldError>{common.required}</FieldError>}
        <div className="flex gap-2">
          <Button type="submit">{common.save}</Button>
          <Button type="button" variant="link" onClick={onClose}>
            {common.cancel}
          </Button>
        </div>
      </SheetFooter>
    </form>
  );
}
