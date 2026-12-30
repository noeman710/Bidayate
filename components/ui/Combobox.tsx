"use client";

import { Popover } from "radix-ui";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/content/routes";
import { IconButton } from "./Button";
import { described, FormField, Input, InputGroup, type Guidance } from "./Field";
import { Icon } from "./Icon";
import { clearance, OptionCheck, tick } from "./Select";

const fold = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim();

type Props = Guidance & {
  l: Locale;
  label: string;
  options: Record<string, string>;
  /** Extra search terms per option, such as English names. */
  aliases?: Record<string, string>;
  /** Keeps the first option visible while scrolling the unfiltered list. */
  pinFirst?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Shown while the list is open and ready for typing. */
  searchPlaceholder?: string;
  listLabel: string;
  emptyLabel: string;
  clearLabel: string;
  control: {
    name: string;
    required?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  };
};

/** Searchable single choice. Focus stays in the input while the list is open. */
export function Combobox({
  l,
  label,
  options,
  aliases,
  pinFirst,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  listLabel,
  emptyLabel,
  clearLabel,
  control,
  hint,
  error,
  marker,
  field,
}: Props) {
  const id = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"pointer" | "keyboard">("keyboard");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const index = useMemo(
    () =>
      Object.entries(options).map(([key, name]) => ({
        key,
        name,
        local: fold(name),
        other: fold(aliases?.[key] ?? ""),
      })),
    [options, aliases],
  );

  const term = fold(query);
  const rank = (item: (typeof index)[number]) =>
    item.other.startsWith(term + " ")
      ? -1
      : item.local.startsWith(term)
        ? 0
        : item.other.startsWith(term)
          ? 1
          : item.local.includes(term) || item.other.includes(term)
            ? 2
            : 3;
  const matches = term ? index.filter((item) => rank(item) < 3).sort((a, b) => rank(a) - rank(b)) : index;
  const current = matches[Math.min(active, matches.length - 1)];

  useEffect(() => {
    if (!open || mode === "pointer") return;
    const frame = requestAnimationFrame(() => {
      const box = list.current;
      const item = box?.querySelector<HTMLElement>("[data-active]");
      if (!box || !item || item.hasAttribute("data-pinned")) return;
      const top = item.offsetTop - (term || !pinFirst ? 0 : item.offsetHeight);
      if (top < box.scrollTop) box.scrollTop = top;
      else if (item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight)
        box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight;
    });
    return () => cancelAnimationFrame(frame);
  }, [open, active, term, mode, pinFirst]);

  function show() {
    if (control.readOnly) return;
    setQuery("");
    setMode("keyboard");
    setActive(
      Math.max(
        0,
        index.findIndex((item) => item.key === value),
      ),
    );
    setOpen(true);
  }
  function hide() {
    setOpen(false);
    setQuery("");
  }
  function choose(key: string) {
    onChange(key);
    hide();
  }
  function keys(event: KeyboardEvent<HTMLInputElement>) {
    const last = matches.length - 1;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (!open) return show();
        setMode("keyboard");
        setActive((at) => Math.max(0, Math.min(last, at + (event.key === "ArrowDown" ? 1 : -1))));
        break;
      case "Enter":
        if (!open) return;
        event.preventDefault();
        if (current) choose(current.key);
        break;
      case "Escape":
        if (!open) return;
        event.preventDefault();
        hide();
        break;
    }
  }
  const keep = (event: { preventDefault: () => void }) => event.preventDefault();

  return (
    <FormField
      id={id}
      l={l}
      label={label}
      hint={hint}
      error={error}
      marker={marker}
      field={field}
      className="combobox"
      disabled={control.disabled}
      readOnly={control.readOnly}
      invalid={control["aria-invalid"]}
    >
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) hide();
        }}
      >
        <Popover.Anchor
          ref={anchor}
          onBlur={(event) => {
            if (!anchor.current?.contains(event.relatedTarget)) hide();
          }}
        >
          <InputGroup
            action={
              open && query ? (
                <IconButton
                  variant="ghost"
                  icon="cross"
                  glyph={16}
                  label={clearLabel}
                  onMouseDown={keep}
                  onClick={() => {
                    setQuery("");
                    setActive(0);
                    input.current?.focus();
                  }}
                />
              ) : (
                <span className="combo-chevron">
                  <Icon name="down" size={18} />
                </span>
              )
            }
          >
            <Input
              {...control}
              {...described(id, { hint, error }, control["aria-describedby"], control["aria-invalid"])}
              enterKeyHint="search"
              ref={input}
              id={id}
              data-slot="combobox-input"
              role="combobox"
              autoComplete="off"
              spellCheck={false}
              aria-expanded={open}
              aria-controls={open ? `${id}-list` : undefined}
              aria-autocomplete="list"
              aria-activedescendant={open && current ? `${id}-${current.key}` : undefined}
              data-value={value}
              placeholder={open ? options[value] || searchPlaceholder || placeholder : placeholder}
              value={open ? query : (options[value] ?? "")}
              onClick={() => {
                if (!open) show();
              }}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
                setMode("keyboard");
                setOpen(true);
              }}
              onKeyDown={keys}
            />
          </InputGroup>
        </Popover.Anchor>
        <Popover.Portal>
          <Popover.Content
            className="popover combo-panel"
            data-slot="combobox-content"
            data-input={mode}
            role="presentation"
            dir={l === "ar" ? "rtl" : "ltr"}
            sideOffset={8}
            align="start"
            collisionPadding={clearance}
            onOpenAutoFocus={keep}
            onCloseAutoFocus={keep}
            onMouseDown={keep}
            // Blur and Escape handle dismissal, so pressing the clear action never closes the list.
            onInteractOutside={keep}
          >
            <ul
              id={`${id}-list`}
              ref={list}
              role="listbox"
              aria-label={listLabel}
              className="select-list"
              data-lenis-prevent
            >
              {matches.map((item, i) => (
                <li
                  key={item.key}
                  id={`${id}-${item.key}`}
                  role="option"
                  className="option"
                  data-slot="combobox-item"
                  aria-selected={item.key === value}
                  data-state={item.key === value ? "checked" : "unchecked"}
                  data-option={item.key}
                  data-active={item === current || undefined}
                  data-highlighted={item === current ? "" : undefined}
                  data-pinned={(pinFirst && !term && i === 0) || undefined}
                  onPointerMove={(event) => {
                    if (event.pointerType === "mouse" && (event.movementX || event.movementY)) {
                      setMode("pointer");
                      setActive(i);
                    }
                  }}
                  onClick={() => choose(item.key)}
                >
                  <span className="option-label">{item.name}</span>
                  <OptionCheck>{item.key === value && tick}</OptionCheck>
                </li>
              ))}
            </ul>
            {!matches.length && (
              <p className="option-empty" role="status">
                {emptyLabel}
              </p>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </FormField>
  );
}
