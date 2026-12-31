"use client";

import Link from "next/link";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { common, fill } from "@/messages/staff";
import { Confirm } from "../Confirm";

/** The buttons at the end of an entry: open, edit and remove. */
export function RowActions({
  name,
  address,
  onEdit,
  onRemove,
}: {
  name: string;
  /** Its page on the website, when it has one. */
  address?: string;
  onEdit?: () => void;
  onRemove?: () => void;
}) {
  return (
    <div className="flex shrink-0 justify-end gap-1">
      {address && (
        <Button variant="ghost" size="icon-sm" asChild>
          <Link href={address} target="_blank" aria-label={`${common.open}: ${name}`} title={common.open}>
            <ExternalLink aria-hidden />
          </Link>
        </Button>
      )}
      {onEdit && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={fill(common.editItem, { name })}
          title={common.edit}
          onClick={onEdit}
        >
          <Pencil aria-hidden />
        </Button>
      )}
      {onRemove && (
        <Confirm
          title={common.removeTitle}
          lead={fill(common.removeLead, { name })}
          onConfirm={onRemove}
          trigger={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={fill(common.removeItem, { name })}
              title={common.remove}
              className="hover:text-destructive"
            >
              <Trash2 aria-hidden />
            </Button>
          }
        />
      )}
    </div>
  );
}
