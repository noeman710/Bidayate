"use client";

import { Dialog, Select as Primitive } from "radix-ui";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Locale } from "@/content/routes";
import { useMedia } from "@/components/layout/Overlays";
import { text } from "@/messages/site";
import { IconButton } from "./Button";
import { described, FormField, HiddenInput, useFormValue, type Guidance } from "./Field";
import { Icon } from "./Icon";

/** Radix reserves the empty string for "no value", so an empty option travels under this key. */
const EMPTY = "__empty";

/** Collision padding that keeps floating panels clear of the sticky header. */
export const clearance = { top: 88, bottom: 12, left: 12, right: 12 };

type Props = Guidance & {
  l: Locale;
  name: string;
  label: string;
  options: Record<string, string>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Describes what to choose while nothing is selected. */
  placeholder?: string;
  /** Adds a first option that maps to the empty value. */
  empty?: string;
  /** Submits the value with its form. */
  submit?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  describedBy?: string;
};

/** Fixed slot so choosing an option never shifts its label. */
export function OptionCheck({ children }: { children?: ReactNode }) {
  return (
    <span className="option-check" aria-hidden="true">
      {children}
    </span>
  );
}
export const tick = <Icon name="tick" size={18} />;

/** Shared styled select. Narrow screens present the same options in a bottom sheet. */
export function Select({
  l,
  name,
  label,
  options,
  value,
  defaultValue = "",
  onChange,
  placeholder,
  empty,
  submit,
  required,
  disabled,
  readOnly,
  invalid,
  describedBy,
  hint,
  error,
  marker,
  field,
}: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useFormValue(defaultValue, root);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState<"pointer" | "keyboard">("keyboard");
  const pressed = useRef<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const sheet = useMedia("(max-width: 767px)");
  const dir = l === "ar" ? "rtl" : "ltr";
  const current = value ?? own;
  const items: [string, string][] = [
    ...(empty ? [[EMPTY, empty] as [string, string]] : []),
    ...Object.entries(options),
  ];
  const chosen = current || (empty ? EMPTY : "");
  const shown = current ? options[current] : empty;
  const toggle = (next: boolean) => setOpen(next && !readOnly);
  const commit = (next: string) => {
    if (!next) return;
    const decoded = next === EMPTY ? "" : next;
    setOwn(decoded);
    onChange?.(decoded);
  };

  const trigger = {
    id,
    className: "control select-trigger",
    "data-slot": "select-trigger",
    "data-field": name,
    "data-value": current,
    "aria-labelledby": `${id}-label ${id}-value`,
    "aria-required": required || undefined,
    ...described(id, { hint, error }, describedBy, invalid || undefined),
    "aria-readonly": readOnly || undefined,
    onKeyDown: () => setInput("keyboard"),
  };
  const face = (
    <>
      <span id={`${id}-value`} className="select-value" data-placeholder={shown ? undefined : ""}>
        {shown ?? placeholder}
      </span>
      <Icon name="down" size={18} />
    </>
  );
  const tracking = {
    "data-lenis-prevent": true,
    "data-input": input,
    onKeyDown: () => setInput("keyboard"),
    onPointerMove: (event: { movementX: number; movementY: number }) => {
      if (event.movementX || event.movementY) setInput("pointer");
    },
  };

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=option]")];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    rows[Math.max(0, Math.min(rows.length - 1, to))]?.focus();
  }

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
      className="select-field"
      disabled={disabled}
      readOnly={readOnly}
      invalid={invalid}
    >
      {submit && <HiddenInput name={name} value={current} />}
      {sheet ? (
        <Dialog.Root open={open} onOpenChange={toggle}>
          <Dialog.Trigger
            {...trigger}
            type="button"
            role="combobox"
            aria-haspopup="dialog"
            disabled={disabled}
            onPointerDown={() => setInput("pointer")}
            onKeyDown={(event) => {
              setInput("keyboard");
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                toggle(true);
              }
            }}
          >
            {face}
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="veil" />
            <Dialog.Content
              className="select-sheet"
              data-slot="sheet-content"
              dir={dir}
              aria-describedby={undefined}
              {...tracking}
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                const row =
                  list.current?.querySelector<HTMLElement>("[aria-selected=true]") ??
                  list.current?.querySelector<HTMLElement>("[role=option]");
                row?.focus();
              }}
            >
              <div className="sheet-head">
                <Dialog.Title>{label}</Dialog.Title>
                <Dialog.Close asChild>
                  <IconButton icon="cross" label={text(l, "close")} size="small" />
                </Dialog.Close>
              </div>
              <div ref={list} className="select-list" role="listbox" aria-label={label} onKeyDown={move}>
                {items.map(([key, option]) => (
                  <button
                    key={key}
                    type="button"
                    role="option"
                    className="option"
                    data-slot="select-item"
                    tabIndex={-1}
                    aria-selected={key === chosen}
                    data-state={key === chosen ? "checked" : "unchecked"}
                    data-option={key === EMPTY ? "" : key}
                    onClick={() => {
                      commit(key);
                      setOpen(false);
                    }}
                  >
                    <span className="option-label">{option}</span>
                    <OptionCheck>{key === chosen && tick}</OptionCheck>
                  </button>
                ))}
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      ) : (
        <Primitive.Root
          value={chosen}
          open={open}
          onOpenChange={toggle}
          dir={dir}
          disabled={disabled}
          onValueChange={commit}
        >
          <Primitive.Trigger
            {...trigger}
            onPointerDown={(event) => {
              setInput("pointer");
              event.preventDefault();
            }}
            onClick={(event) => {
              event.currentTarget.focus();
              toggle(true);
            }}
          >
            {face}
          </Primitive.Trigger>
          <Primitive.Portal>
            <Primitive.Content
              className="popover select-panel"
              data-slot="select-content"
              position="popper"
              sideOffset={8}
              align="start"
              collisionPadding={clearance}
              {...tracking}
            >
              <Primitive.Viewport className="select-list">
                {items.map(([key, option]) => (
                  <Primitive.Item
                    key={key}
                    value={key}
                    className="option"
                    data-slot="select-item"
                    data-option={key === EMPTY ? "" : key}
                    onPointerDown={() => {
                      pressed.current = key;
                    }}
                    onPointerUp={(event) => {
                      // Commit only when press and release happen on the same row.
                      if (pressed.current !== key) event.preventDefault();
                      pressed.current = null;
                    }}
                  >
                    <span className="option-label">
                      <Primitive.ItemText>{option}</Primitive.ItemText>
                    </span>
                    <OptionCheck>
                      <Primitive.ItemIndicator>{tick}</Primitive.ItemIndicator>
                    </OptionCheck>
                  </Primitive.Item>
                ))}
              </Primitive.Viewport>
            </Primitive.Content>
          </Primitive.Portal>
        </Primitive.Root>
      )}
    </FormField>
  );
}
