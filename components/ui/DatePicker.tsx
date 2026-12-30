"use client";

import { Popover } from "radix-ui";
import { useId, useRef, useState } from "react";
import { DayPicker, type ChevronProps } from "react-day-picker";
import { arMA } from "react-day-picker/locale/ar-MA";
import { enGB } from "react-day-picker/locale/en-GB";
import { es } from "react-day-picker/locale/es";
import { fr } from "react-day-picker/locale/fr";
import type { Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { Button } from "./Button";
import { described, FormField, HiddenInput, useFormValue, type Guidance } from "./Field";
import { Icon } from "./Icon";

const calendars = { en: enGB, ar: arMA, fr, es };
const pad = (n: number) => String(n).padStart(2, "0");
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function fromISO(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : undefined;
}

// The calendar already mirrors orientation in RTL, so undo the adapter's own mirroring.
const Chevron = ({ orientation }: ChevronProps) => (
  <Icon name={orientation === "left" ? "previous" : "next"} size={18} />
);

/** Single date, submitted as YYYY-MM-DD like a native date input. */
export function DatePicker({
  l,
  name,
  label,
  defaultValue = "",
  placeholder,
  disabled,
  readOnly,
  invalid,
  hint,
  error,
  marker,
  field,
}: Guidance & {
  l: Locale;
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [value, setValue] = useFormValue(defaultValue, root);
  const [open, setOpen] = useState(false);
  const selected = fromISO(value);
  const shown =
    selected &&
    new Intl.DateTimeFormat(l === "en" ? "en-GB" : l, { day: "numeric", month: "short", year: "numeric" }).format(
      selected,
    );
  const choose = (next: string) => {
    setValue(next);
    setOpen(false);
  };

  return (
    <FormField
      ref={root}
      id={id}
      l={l}
      label={label}
      hint={hint}
      error={error}
      marker={marker}
      field={field}
      disabled={disabled}
      readOnly={readOnly}
      invalid={invalid}
    >
      <HiddenInput name={name} value={value} />
      <Popover.Root open={open} onOpenChange={(next) => setOpen(next && !readOnly)}>
        <Popover.Trigger
          id={id}
          type="button"
          className="control select-trigger"
          data-slot="date-trigger"
          data-field={name}
          data-value={value}
          disabled={disabled}
          aria-labelledby={`${id}-label ${id}-value`}
          {...described(id, { hint, error }, undefined, invalid || undefined)}
          aria-readonly={readOnly || undefined}
        >
          <span id={`${id}-value`} className="select-value" data-placeholder={shown ? undefined : ""}>
            {shown ?? placeholder ?? text(l, "pickDate")}
          </span>
          <Icon name="calendar" size={18} />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="popover date-panel"
            data-slot="popover-content"
            dir={l === "ar" ? "rtl" : "ltr"}
            lang={l}
            aria-label={label}
            sideOffset={8}
            align="start"
            collisionPadding={12}
            data-lenis-prevent
            onOpenAutoFocus={(event) => event.preventDefault()}
          >
            <DayPicker
              mode="single"
              autoFocus
              showOutsideDays
              selected={selected}
              defaultMonth={selected}
              locale={calendars[l]}
              dir={l === "ar" ? "rtl" : "ltr"}
              components={{ Chevron }}
              onSelect={(day) => choose(day ? toISO(day) : "")}
            />
            {value && (
              <Button variant="text" size="small" className="date-clear" onClick={() => choose("")}>
                {text(l, "clearDate")}
              </Button>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </FormField>
  );
}
