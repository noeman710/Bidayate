"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/field";
import { Input } from "@/components/shadcn/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import { Switch } from "@/components/shadcn/switch";
import { Textarea } from "@/components/shadcn/textarea";
import type { Locale } from "@/content/routes";
import type { Localized } from "@/lib/admin/types";
import { password as copy } from "@/messages/staff";

type Shared = { label: string; hint?: string; error?: string; className?: string };

function Frame({
  id,
  label,
  hint,
  error,
  className,
  children,
}: Shared & { id: string; children: (props: Record<string, unknown>) => ReactNode }) {
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <Field data-invalid={Boolean(error)} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": described || undefined })}
      {hint && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  );
}

type TextProps = Shared & { value: string; onChange: (value: string) => void } & Omit<
    ComponentProps<"input">,
    "value" | "onChange" | "className"
  >;

export function TextField({ label, hint, error, className, onChange, ...props }: TextProps) {
  const id = useId();
  return (
    <Frame {...{ id, label, hint, error, className }}>
      {(field) => <Input {...props} {...field} onChange={(event) => onChange(event.target.value)} />}
    </Frame>
  );
}

/** A password that can be shown. It has `data-field` instead of a name, so it is not sent with the form. */
export function PasswordField({
  field: name,
  label,
  error,
  value,
  placeholder,
  autoComplete,
  onChange,
}: {
  field: string;
  label: string;
  error?: string;
  value: string;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
  onChange: (value: string) => void;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const Glyph = shown ? EyeOff : Eye;
  return (
    <Frame {...{ id, label, error }}>
      {(field) => (
        <div className="relative">
          <Input
            {...field}
            {...{ value, placeholder, autoComplete }}
            type={shown ? "text" : "password"}
            data-field={name}
            className="pr-12"
            onChange={(event) => onChange(event.target.value)}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-1/2 right-1.5 -translate-y-1/2"
            aria-label={shown ? copy.hide : copy.show}
            aria-pressed={shown}
            onClick={() => setShown(!shown)}
          >
            <Glyph aria-hidden />
          </Button>
        </div>
      )}
    </Frame>
  );
}

export function LongField({
  label,
  hint,
  error,
  className,
  onChange,
  ...props
}: Shared & { value: string; onChange: (value: string) => void } & Omit<
    ComponentProps<"textarea">,
    "value" | "onChange" | "className"
  >) {
  const id = useId();
  return (
    <Frame {...{ id, label, hint, error, className }}>
      {(field) => (
        <Textarea
          {...props}
          {...field}
          // The field grows with its text, from this many lines up.
          style={{ minHeight: `calc(${props.rows ?? 4}lh + 1.25rem)` }}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Frame>
  );
}

/** `name` submits the choice with a form and lets `focusField` find it. */
export function ChoiceField({
  label,
  hint,
  error,
  className,
  name,
  value,
  onChange,
  options,
  placeholder,
  disabled,
}: Shared & {
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: Record<string, string>;
  placeholder?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <Frame {...{ id, label, hint, error, className }}>
      {(field) => (
        <>
          <Select value={value} onValueChange={onChange} disabled={disabled}>
            <SelectTrigger {...field} data-field={name} className="w-full">
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(options).map(([key, text]) => (
                <SelectItem key={key} value={key} data-option={key}>
                  {text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {name && <Input type="hidden" name={name} value={value} />}
        </>
      )}
    </Frame>
  );
}

export function SwitchField({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {hint && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
      </FieldContent>
      <Switch id={id} aria-describedby={hint && `${id}-hint`} checked={checked} onCheckedChange={onChange} />
    </Field>
  );
}

export type Writing = { lang: Locale; dir: "ltr" | "rtl" };
export const writing = (l: Locale): Writing => ({ lang: l, dir: l === "ar" ? "rtl" : "ltr" });
export const blank = (): Localized => ({ en: "", ar: "", fr: "", es: "" });

/** A text in one language of a `Localized` value. */
export function LocalizedField({
  l,
  value,
  onChange,
  long = false,
  rows = 4,
  ...props
}: Shared & {
  l: Locale;
  value: Localized;
  onChange: (value: Localized) => void;
  long?: boolean;
  rows?: number;
  placeholder?: string;
}) {
  const shared = {
    ...props,
    ...writing(l),
    value: value[l],
    onChange: (next: string) => onChange({ ...value, [l]: next }),
  };
  return long ? <LongField {...shared} rows={rows} /> : <TextField {...shared} />;
}

export const focusField = (form: HTMLFormElement | null, name: string) =>
  form
    ?.querySelector<HTMLElement>(`[data-field="${name}"], :is(input:not([type=hidden]), textarea)[name="${name}"]`)
    ?.focus();
