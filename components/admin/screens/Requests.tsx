"use client";

import Link from "next/link";
import { startTransition, useState } from "react";
import { ExternalLink, Inbox, Mail, MessageCircle, Phone, StickyNote } from "lucide-react";
import { mark } from "@/app/admin/actions";
import { Button } from "@/components/shadcn/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/shadcn/card";
import { paths, requestSteps, type RequestStep } from "@/content/staff";
import type { RequestRow } from "@/lib/admin/types";
import type { SummarySection } from "@/lib/summary";
import { fill, panel, stepLabels, ui } from "@/messages/staff";
import { DataTable, type Column } from "../DataTable";
import { ChoiceField, LongField } from "../fields";
import { Nothing } from "../Nothing";
import { Status, type Tone } from "../Page";
import { confirmPreview, useKept } from "../preview";

const copy = panel.requests;
const tones: Record<RequestStep, Tone> = {
  new: "orange",
  read: "sky",
  contacted: "blue",
  progress: "yellow",
  done: "green",
};

/** The backend knows new and read. The later steps and the notes are kept in the preview until it stores them. */
export const useSteps = () => useKept<Record<string, RequestStep>>("request-steps", {});
export const stepOf = (steps: Record<string, RequestStep>, row: Pick<RequestRow, "id" | "unread">): RequestStep =>
  row.unread ? "new" : (steps[row.id] ?? "read");

function StepBadge({ row }: { row: RequestRow }) {
  const [steps] = useSteps();
  const step = stepOf(steps, row);
  return <Status tone={tones[step]}>{stepLabels[step]}</Status>;
}

const unique = (values: string[]) =>
  Object.fromEntries([...new Set(values.filter(Boolean))].sort().map((value) => [value, value]));

export function RequestTable({ rows }: { rows: RequestRow[] }) {
  const [steps] = useSteps();
  const columns: Column<RequestRow>[] = [
    {
      id: "client",
      label: copy.client,
      main: true,
      value: (row) => row.name,
      cell: (row) => (
        <Link href={paths.submission(row.id)} className="group grid">
          <bdi className="font-medium underline-offset-4 group-hover:underline">{row.name}</bdi>
          <span className="text-muted-foreground">{row.email || row.phone}</span>
        </Link>
      ),
    },
    { id: "service", label: copy.service, value: (row) => row.service, className: "hidden md:table-cell" },
    { id: "destination", label: copy.destination, value: (row) => row.destination, className: "hidden lg:table-cell" },
    { id: "language", label: copy.language, value: (row) => row.language, className: "hidden xl:table-cell" },
    {
      id: "received",
      label: copy.received,
      value: (row) => Date.parse(row.created),
      cell: (row) => <time dateTime={row.created}>{row.date}</time>,
      className: "hidden whitespace-nowrap sm:table-cell",
    },
    {
      id: "step",
      label: copy.step,
      value: (row) => requestSteps.indexOf(stepOf(steps, row)),
      cell: (row) => <StepBadge row={row} />,
    },
  ];
  return (
    <DataTable
      id="requests"
      rows={rows}
      columns={columns}
      search={copy.search}
      find={(row) => [row.name, row.email, row.phone].join(" ")}
      empty={{
        icons: [Inbox, Mail, MessageCircle],
        title: ui.emptyInbox,
        lead: ui.emptyInboxLead,
        children: (
          <Button variant="secondary" asChild>
            <Link href={paths.form} target="_blank">
              <ExternalLink aria-hidden />
              {ui.openForm}
            </Link>
          </Button>
        ),
      }}
      filters={[
        { id: "step", label: copy.step, options: stepLabels, value: (row) => stepOf(steps, row) },
        {
          id: "service",
          label: copy.service,
          options: unique(rows.map((row) => row.service)),
          value: (row) => row.service,
        },
        {
          id: "language",
          label: copy.language,
          options: unique(rows.map((row) => row.language)),
          value: (row) => row.language,
        },
      ]}
    />
  );
}

type Note = { id: number; text: string };

export function RequestDetail({ row, sections }: { row: RequestRow; sections: SummarySection[] }) {
  const [steps, setSteps] = useSteps();
  const [notes, setNotes] = useKept<Note[]>(`request-notes-${row.id}`, []);
  const [note, setNote] = useState("");
  const digits = row.phone.replace(/\D/g, "");
  const ways = [
    { label: copy.whatsapp, href: digits && `https://wa.me/${digits}`, Glyph: MessageCircle },
    { label: copy.call, href: digits && `tel:+${digits}`, Glyph: Phone },
    { label: copy.email, href: row.email && `mailto:${row.email}`, Glyph: Mail },
  ].filter((way) => way.href);

  function move(value: string) {
    const step = value as RequestStep;
    setSteps({ ...steps, [row.id]: step });
    if ((step === "new") !== row.unread) startTransition(() => mark(row.id, step === "new"));
    if (step !== "new" && step !== "read") confirmPreview(fill(copy.stepSaved, { step: stepLabels[step] }));
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-4">
        {sections.map(({ step, title, rows }) => (
          <Card key={step}>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {rows.map(({ key, label, value, dir }) => (
                  <div key={key} className={value.length > 60 ? "sm:col-span-2" : undefined}>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd dir={dir} className="text-left font-medium wrap-anywhere whitespace-pre-line">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="flex flex-col gap-4 max-lg:order-first">
        <Card>
          <CardContent className="flex flex-col gap-5">
            <ChoiceField
              label={copy.next}
              hint={copy.nextLead}
              value={stepOf(steps, row)}
              options={stepLabels}
              onChange={move}
            />
            {ways.length > 0 && (
              <div className="flex flex-col gap-2">
                {ways.map(({ label, href, Glyph }, i) => (
                  <Button key={label} variant={i ? "secondary" : "default"} asChild>
                    <Link href={href} target={href.startsWith("https") ? "_blank" : undefined} rel="noreferrer">
                      <Glyph aria-hidden />
                      {label}
                    </Link>
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{copy.notes}</CardTitle>
            <CardDescription>{copy.notesLead}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-col items-start gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (!note.trim()) return;
                setNotes([{ id: (notes[0]?.id ?? 0) + 1, text: note.trim() }, ...notes]);
                setNote("");
                confirmPreview(copy.noteAdded);
              }}
            >
              {notes.length ? (
                <ul className="flex flex-col gap-2 self-stretch">
                  {notes.map(({ id, text }) => (
                    <li
                      key={id}
                      dir="auto"
                      className="rounded-xl bg-background px-4 py-3 text-sm wrap-anywhere whitespace-pre-line"
                    >
                      {text}
                    </li>
                  ))}
                </ul>
              ) : (
                <Nothing small icons={[StickyNote]} title={copy.noNotes} lead={copy.noNotesLead} />
              )}
              <LongField
                label={copy.addNote}
                placeholder={copy.notePlaceholder}
                rows={3}
                value={note}
                onChange={setNote}
              />
              <Button type="submit" variant="secondary" disabled={!note.trim()}>
                {copy.addNote}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
