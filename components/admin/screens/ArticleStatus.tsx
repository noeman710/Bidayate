"use client";

import Link from "next/link";
import { ExternalLink, Trash2 } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { common, fill, ui } from "@/messages/staff";
import { Confirm } from "../Confirm";
import { Status } from "../Page";
import { Submit } from "../Submit";

/** Whether an article is public, and what can be done about it. */
export function ArticleStatus({
  title,
  address,
  published,
  unpublish,
  destroy,
}: {
  title: string;
  address: string;
  published: boolean;
  unpublish: () => Promise<void>;
  destroy: () => Promise<void>;
}) {
  return (
    <>
      <Status tone={published ? "green" : "yellow"}>{published ? ui.published : ui.draft}</Status>
      {published && (
        <>
          <Button variant="outline" asChild>
            <Link href={address} target="_blank">
              <ExternalLink aria-hidden />
              {ui.view}
            </Link>
          </Button>
          <form action={unpublish}>
            <Submit variant="outline">{ui.unpublish}</Submit>
          </form>
        </>
      )}
      <Confirm
        title={common.removeTitle}
        lead={fill(ui.deleteCopy, { name: title })}
        onConfirm={destroy}
        trigger={
          <Button variant="ghost" className="text-destructive hover:text-destructive">
            <Trash2 aria-hidden />
            {ui.delete}
          </Button>
        }
      />
    </>
  );
}
