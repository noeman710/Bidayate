"use client";

import { Checkbox as CheckboxPrimitive, Progress as ProgressPrimitive, RadioGroup as RadioPrimitive } from "radix-ui";
import { useId, type ComponentProps, type ReactNode } from "react";
import type { Locale } from "@/content/routes";
import { described, FormField, ids, type Guidance } from "./Field";
import { Icon, type IconName } from "./Icon";

type RadioProps = Guidance & {
  l: Locale;
  name?: string;
  label: string;
  options: Record<string, string>;
  /** Short explanations for choices whose meaning may be unclear. */
  descriptions?: Record<string, string>;
  icons?: Record<string, IconName>;
  value: string;
  onChange: (value: string) => void;
  /** Cards for a few options, compact rows for long lists, tiles for one-tap choices. */
  variant?: "card" | "row" | "tile";
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  describedBy?: string;
  className?: string;
};

export function RadioGroup({
  l,
  name,
  label,
  options,
  descriptions,
  icons,
  value,
  onChange,
  variant,
  required,
  invalid,
  disabled,
  readOnly,
  describedBy,
  className,
  hint,
  error,
  marker,
  field,
}: RadioProps) {
  const id = useId();
  const items = Object.entries(options);
  const aria = described(id, { hint, error }, describedBy, invalid || undefined);
  return (
    <FormField
      id={id}
      l={l}
      label={label}
      hint={hint}
      error={error}
      marker={marker}
      field={field}
      group
      className={`choice-group ${className ?? ""}`.trim()}
      disabled={disabled}
      readOnly={readOnly}
      invalid={invalid}
    >
      <RadioPrimitive.Root
        className="choice-list"
        data-slot="radio-group"
        data-variant={variant ?? (items.length > 4 ? "row" : "card")}
        data-value={variant === "tile" ? value : undefined}
        name={name}
        value={value}
        onValueChange={(next) => {
          if (!readOnly) onChange(next);
        }}
        required={required}
        disabled={disabled}
        dir={l === "ar" ? "rtl" : "ltr"}
        aria-labelledby={`${id}-label`}
        aria-readonly={readOnly || undefined}
        {...aria}
      >
        {items.map(([key, option]) => {
          const note = descriptions?.[key];
          const icon = icons?.[key];
          return (
            <label key={key} className="choice-item">
              <RadioPrimitive.Item
                value={key}
                className="radio"
                data-slot="radio-group-item"
                data-field={name}
                aria-labelledby={note ? `${id}-${key}` : undefined}
                aria-describedby={ids(note && `${id}-${key}-note`, aria["aria-describedby"])}
              >
                {variant === "tile" ? (
                  <RadioPrimitive.Indicator forceMount className="checkbox-mark">
                    <Icon name="tick" size={14} />
                  </RadioPrimitive.Indicator>
                ) : (
                  <RadioPrimitive.Indicator forceMount className="radio-dot" />
                )}
              </RadioPrimitive.Item>
              {icon && (
                <span className="choice-icon" aria-hidden="true">
                  <Icon name={icon} size={24} />
                </span>
              )}
              {note ? (
                <span className="choice-copy">
                  <span id={`${id}-${key}`}>{option}</span>
                  <small id={`${id}-${key}-note`}>{note}</small>
                </span>
              ) : (
                <span>{option}</span>
              )}
            </label>
          );
        })}
      </RadioPrimitive.Root>
    </FormField>
  );
}

type CheckProps = Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "onChange" | "onCheckedChange" | "children"> &
  Guidance & {
    onChange?: (checked: boolean) => void;
    children: ReactNode;
    variant?: "row" | "card";
    readOnly?: boolean;
  };

export function Checkbox({
  onChange,
  children,
  variant = "row",
  className,
  name,
  hint,
  error,
  l,
  field,
  readOnly,
  ...props
}: CheckProps) {
  const auto = useId();
  const id = props.id ?? auto;
  const guided = Boolean(hint || error || field);
  const box = (
    <label className={`choice-item check-item ${className ?? ""}`.trim()} data-variant={variant}>
      <CheckboxPrimitive.Root
        {...props}
        {...described(id, { hint, error }, props["aria-describedby"], props["aria-invalid"])}
        id={id}
        name={name}
        data-field={name}
        className="checkbox"
        data-slot="checkbox"
        aria-readonly={readOnly || undefined}
        onCheckedChange={(next) => {
          if (!readOnly) onChange?.(next === true);
        }}
      >
        <CheckboxPrimitive.Indicator forceMount className="checkbox-mark">
          <Icon name="tick" size={16} />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <span>{children}</span>
    </label>
  );
  return guided ? (
    <FormField
      id={id}
      l={l}
      hint={hint}
      error={error}
      field={field}
      className="check-field"
      disabled={props.disabled}
      readOnly={readOnly}
    >
      {box}
    </FormField>
  ) : (
    box
  );
}

export function CheckboxGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="check-group">
      <legend className="choice-legend">{label}</legend>
      {children}
    </fieldset>
  );
}

export function Meter({
  value,
  max,
  label,
  valueLabel,
}: {
  value: number;
  max: number;
  label: string;
  valueLabel: string;
}) {
  return (
    <ProgressPrimitive.Root
      className="meter"
      data-slot="progress"
      max={max}
      value={value}
      aria-label={label}
      getValueLabel={() => valueLabel}
    >
      <ProgressPrimitive.Indicator style={{ transform: `scaleX(${max ? value / max : 0})` }} />
    </ProgressPrimitive.Root>
  );
}

export function Steps({
  value,
  max,
  label,
  valueLabel,
}: {
  value: number;
  max: number;
  label: string;
  valueLabel: string;
}) {
  return (
    <ProgressPrimitive.Root
      className="steps"
      data-slot="progress"
      max={max}
      value={value}
      aria-label={label}
      getValueLabel={() => valueLabel}
    >
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className="steps-segment" data-filled={i < value || undefined}>
          <span />
        </span>
      ))}
    </ProgressPrimitive.Root>
  );
}
