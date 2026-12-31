"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/shadcn/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/shadcn/card";
import type { SettingsData } from "@/lib/admin/types";
import { common, panel } from "@/messages/staff";
import { LocalizedField, SwitchField, TextField } from "../fields";
import { Page } from "../Page";
import { WriteOnce } from "../WriteOnce";
import { confirmPreview, useKept } from "../preview";

const copy = panel.settings;

function Block({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{lead}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">{children}</CardContent>
    </Card>
  );
}

export function SettingsForm({ initial }: { initial: SettingsData }) {
  const [saved, setSaved] = useKept("settings", initial);
  const [draft, setDraft] = useState(saved);
  const set = (patch: Partial<SettingsData>) => setDraft({ ...draft, ...patch });
  const number = (key: "articlesPerPage" | "articlesOnHome" | "readingSpeed") => (
    <TextField
      label={copy[key]}
      type="number"
      min={1}
      value={String(draft[key] || "")}
      onChange={(value) => set({ [key]: Number(value) })}
    />
  );
  return (
    <Page area="settings">
      <form
        className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(draft);
          confirmPreview(common.saved, copy.name);
        }}
      >
        <Block title={copy.contact} lead={copy.contactLead}>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              label={copy.phone}
              type="tel"
              placeholder={copy.phonePlaceholder}
              value={draft.phone}
              onChange={(phone) => set({ phone })}
            />
            <TextField
              label={copy.whatsapp}
              type="tel"
              placeholder={copy.phonePlaceholder}
              value={draft.whatsapp}
              onChange={(whatsapp) => set({ whatsapp })}
            />
          </div>
          <TextField
            label={copy.email}
            type="email"
            placeholder={copy.emailPlaceholder}
            value={draft.email}
            onChange={(email) => set({ email })}
          />
          <WriteOnce draft={draft} set={set}>
            {(l, set) => (
              <>
                <LocalizedField
                  l={l}
                  long
                  rows={2}
                  label={copy.address}
                  placeholder={copy.addressPlaceholder}
                  value={draft.address}
                  onChange={(address) => set({ address })}
                />
                <LocalizedField
                  l={l}
                  long
                  rows={2}
                  label={copy.hours}
                  placeholder={copy.hoursPlaceholder}
                  value={draft.hours}
                  onChange={(hours) => set({ hours })}
                />
              </>
            )}
          </WriteOnce>
        </Block>
        <div className="flex flex-col gap-4">
          <Block title={copy.search} lead={copy.searchLead}>
            <SwitchField
              label={copy.indexable}
              checked={draft.indexable}
              onChange={(indexable) => set({ indexable })}
            />
            <TextField label={copy.siteUrl} type="url" value={draft.siteUrl} onChange={(siteUrl) => set({ siteUrl })} />
          </Block>
          <Block title={copy.lists} lead={copy.listsLead}>
            <div className="grid gap-6 sm:grid-cols-2">
              {number("articlesPerPage")}
              {number("articlesOnHome")}
              {number("readingSpeed")}
              <TextField label={copy.timeZone} value={draft.timeZone} onChange={(timeZone) => set({ timeZone })} />
            </div>
          </Block>
        </div>
        <div className="xl:col-span-2">
          <Button type="submit">{common.save}</Button>
        </div>
      </form>
    </Page>
  );
}
