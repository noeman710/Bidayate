"use client";

import { useState, type ReactNode } from "react";
import { locales, type Locale } from "@/content/routes";
import type { Translated } from "@/lib/admin/types";
import { fill, languageNames, translation as copy } from "@/messages/staff";
import { ChoiceField, SwitchField } from "./fields";
import { Status } from "./Page";
import { useKept } from "./preview";

const others = (l: Locale) => locales.filter((other) => other !== l);
const names = new Intl.ListFormat("en-GB");
/** `Arabic, French, and Spanish` for everything except the language being written. */
export const otherLanguages = (l: Locale) => names.format(others(l).map((other) => languageNames[other]));

/** The language staff like to write in. It is the same on every screen. */
export const useWriting = () => useKept<Locale>("writing", locales[0]);

/**
 * Fields in one language. Saving marks the other languages as `pending`, so the backend can translate them;
 * with the switch off only this language changes, to correct a translation.
 */
export function WriteOnce<T extends Translated>({
  draft,
  set,
  children,
}: {
  draft: T;
  set: (patch: Partial<T>) => void;
  /** Use the `set` given here for translated text. */
  children: (l: Locale, set: (patch: Partial<T>) => void) => ReactNode;
}) {
  const [l, setLanguage] = useWriting();
  const [all, setAll] = useState(true);
  const [edited, setEdited] = useState(false);
  const pending = (every: boolean) =>
    ({ pending: every ? others(l) : draft.pending?.filter((other) => other !== l) }) as Partial<T>;
  return (
    <>
      <ChoiceField
        label={copy.write}
        hint={copy.writeLead}
        value={l}
        options={languageNames}
        onChange={(value) => {
          setLanguage(value as Locale);
          setEdited(false);
        }}
      />
      {children(l, (patch) => {
        setEdited(true);
        set({ ...patch, ...pending(all) });
      })}
      <div className="rounded-2xl bg-muted p-5">
        <SwitchField
          label={copy.all}
          hint={
            all
              ? fill(copy.allLead, { languages: otherLanguages(l) })
              : fill(copy.onlyLead, { language: languageNames[l] })
          }
          checked={all}
          onChange={(every) => {
            setAll(every);
            if (edited) set(pending(every));
          }}
        />
      </div>
    </>
  );
}

/** Says that an entry has changed and its translations have not followed yet. */
export const Pending = ({ item }: { item: Translated }) =>
  item.pending?.length ? <Status tone="yellow">{copy.waiting}</Status> : null;
