"use client";

import Image from "next/image";
import Link from "next/link";
import { ImageIcon, Newspaper, PenLine, Plus } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { locales } from "@/content/routes";
import { paths } from "@/content/staff";
import type { ArticleRow } from "@/lib/admin/types";
import { common, languageNames, panel, postLabels, translation, ui } from "@/messages/staff";
import { DataTable, type Column } from "../DataTable";
import { Page, Status } from "../Page";
import { RowActions } from "./RowActions";
import { useRouter } from "next/navigation";
import { cn } from "cn";

const copy = panel.articles;

export function Articles({ rows, notice }: { rows: ArticleRow[]; notice?: string | string[] }) {
  const router = useRouter();
  const topics = Object.fromEntries(rows.map(({ topic }) => [topic, topic]));
  const columns: Column<ArticleRow>[] = [
    {
      id: "article",
      label: copy.article,
      main: true,
      value: (row) => row.title,
      cell: (row) => (
        <span className="flex items-center gap-4">
          <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-accent max-sm:hidden">
            {row.cover && <Image src={row.cover} alt="" fill sizes="80px" className="object-cover" />}
          </span>
          <Link href={paths.edit(row.id)} className="font-medium underline-offset-4 hover:underline">
            <bdi lang={row.locale}>{row.title}</bdi>
          </Link>
        </span>
      ),
    },
    {
      id: "languages",
      label: copy.languages,
      value: (row) => row.versions.filter((version) => version.published).length,
      cell: (row) => (
        <ul className="flex gap-1">
          {locales.map((l) => {
            const online = row.versions.some((version) => version.locale === l && version.published);
            return (
              <li
                key={l}
                title={languageNames[l]}
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium uppercase",
                  online ? "bg-green-soft text-green-ink" : "bg-muted text-muted-foreground",
                )}
              >
                <span aria-hidden>{l}</span>
                <span className="sr-only">
                  {languageNames[l]}: {online ? translation.online : translation.off}
                </span>
              </li>
            );
          })}
        </ul>
      ),
      className: "hidden md:table-cell",
    },
    { id: "topic", label: postLabels.topic, value: (row) => row.topic, className: "hidden lg:table-cell" },
    {
      id: "updated",
      label: copy.updated,
      value: (row) => Date.parse(row.updated) || 0,
      cell: (row) => row.date,
      className: "hidden whitespace-nowrap xl:table-cell",
    },
    {
      id: "status",
      label: ui.status,
      value: (row) => (row.published ? ui.published : ui.draft),
      cell: (row) => (
        <Status tone={row.published ? "green" : "yellow"}>{row.published ? ui.published : ui.draft}</Status>
      ),
    },
    {
      id: "actions",
      label: common.more,
      actions: true,
      value: () => "",
      cell: (row) => <RowActions name={row.title} onEdit={() => router.push(paths.edit(row.id))} />,
    },
  ];
  const create = (
    <Button asChild>
      <Link href={paths.create}>
        <Plus aria-hidden />
        {ui.newPost}
      </Link>
    </Button>
  );
  return (
    <Page area="blog" notice={notice} action={rows.length > 0 && create}>
      <DataTable
        id="articles"
        rows={rows}
        columns={columns}
        search={copy.search}
        find={(row) => row.title}
        empty={{
          icons: [Newspaper, PenLine, ImageIcon],
          title: ui.emptyBlog,
          lead: ui.emptyBlogLead,
          children: create,
        }}
        filters={[
          { id: "topic", label: postLabels.topic, options: topics, value: (row) => row.topic },
          {
            id: "status",
            label: ui.status,
            options: { published: ui.published, draft: ui.draft },
            value: (row) => (row.published ? "published" : "draft"),
          },
        ]}
      />
    </Page>
  );
}
