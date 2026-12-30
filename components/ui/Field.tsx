"use client";

import { Label } from "radix-ui";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import type { Locale } from "@/content/routes";
import { formText } from "@/messages/forms";
import { IconButton } from "./Button";
import { Icon, type IconName } from "./Icon";

const join = (base: string, extra?: string) => (extra ? `${base} ${extra}` : base);
export const ids = (...list: (string | false | null | undefined)[]) => list.filter(Boolean).join(" ") || undefined;

/** Local state for an uncontrolled field that follows its form's reset. */
export function useFormValue(initial: string, anchor: RefObject<HTMLElement | null>) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const form = anchor.current?.closest("form");
    const reset = () => setValue(initial);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [anchor, initial]);
  return [value, setValue] as const;
}

/** Guidance shared by every labelled control. */
export type Guidance = {
  /** Locale of the required or optional marker. */
  l?: Locale;
  hint?: ReactNode;
  error?: ReactNode;
  /** Shows a required or optional marker beside the label. */
  marker?: "required" | "optional";
  /** Stable field name exposed on the wrapper. */
  field?: string;
};

/** Attributes that tie a control to the guidance rendered by FormField. */
export function described(
  id: string,
  { hint, error }: Pick<Guidance, "hint" | "error">,
  extra?: string,
  invalid?: ComponentProps<"input">["aria-invalid"],
) {
  return {
    "aria-describedby": ids(error ? `${id}-error` : undefined, hint ? `${id}-hint` : undefined, extra),
    "aria-invalid": error ? true : invalid,
  };
}

function FieldLabel({
  id,
  children,
  marker,
  l = "en",
  alert,
  group,
}: {
  id: string;
  children: ReactNode;
  marker?: Guidance["marker"];
  l?: Locale;
  alert?: boolean;
  group?: boolean;
}) {
  const content = (
    <>
      <span id={`${id}-label`}>{children}</span>
      {/* Required is already announced by the control itself. */}
      {marker && (
        <>
          {" "}
          <span className="field-marker" data-marker={marker} aria-hidden={marker === "required" || undefined}>
            {formText(l, marker)}
          </span>
        </>
      )}
    </>
  );
  return group ? (
    <div className="field-label" data-slot="field-label">
      {content}
    </div>
  ) : (
    <Label.Root className="field-label" data-slot="field-label" htmlFor={id} role={alert ? "alert" : undefined}>
      {content}
    </Label.Root>
  );
}

function FieldDescription({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p className="field-hint" data-slot="field-description" id={`${id}-hint`}>
      {children}
    </p>
  );
}

function FieldError({ id, children, className }: { id: string; children?: ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <div id={id} className={join("field-error", className)} data-slot="field-error" role="alert">
      <Icon name="info" size={18} />
      <span>{children}</span>
    </div>
  );
}

/** Vertical rhythm between fields. */
export function FieldGroup({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="field-group" {...props} className={join("field-group", className)} />;
}

/**
 * The one structure for a labelled control: persistent label, control, validation
 * message and helper text. Pass the same `id` and `described()` to the control.
 * Without a `label` the control carries its own, as a checkbox does.
 */
export function FormField({
  id,
  label,
  hint,
  error,
  marker,
  l,
  field,
  className,
  children,
  alert,
  group,
  disabled,
  readOnly,
  invalid,
  ref,
}: Guidance & {
  id: string;
  label?: ReactNode;
  className?: string;
  children: ReactNode;
  alert?: boolean;
  group?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      className={join("field", className)}
      data-slot="field"
      data-name={field}
      data-invalid={error || invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-readonly={readOnly ? "" : undefined}
    >
      {label !== undefined && (
        <FieldLabel id={id} marker={marker} l={l} alert={alert} group={group}>
          {label}
        </FieldLabel>
      )}
      {children}
      <FieldError id={`${id}-error`}>{error}</FieldError>
      {hint && <FieldDescription id={id}>{hint}</FieldDescription>}
    </div>
  );
}

/** Keyboard and autofill defaults for each input type. */
const defaults: Record<string, ComponentProps<"input">> = {
  email: { autoComplete: "email", inputMode: "email", dir: "ltr", spellCheck: false, autoCapitalize: "none" },
  tel: { autoComplete: "tel", inputMode: "tel", dir: "ltr" },
  url: { inputMode: "url", dir: "ltr", spellCheck: false, autoCapitalize: "none" },
  search: { autoComplete: "off", enterKeyHint: "search" },
};

export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return <input type={type} data-slot="input" {...defaults[type]} {...props} className={join("control", className)} />;
}

function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" {...props} className={join("control", className)} />;
}

/** Carries a value with its form when the visible control is not a native input. */
export function HiddenInput({ name, value }: { name: string; value: string }) {
  return <input type="hidden" name={name} value={value} />;
}

/** An input with a leading icon and an optional trailing action. */
export function InputGroup({ icon, action, children }: { icon?: IconName; action?: ReactNode; children: ReactNode }) {
  return (
    <div
      className="input-group"
      data-slot="input-group"
      data-icon={icon ? "" : undefined}
      data-action={action ? "" : undefined}
    >
      {icon && (
        <span className="input-addon">
          <Icon name={icon} size={18} />
        </span>
      )}
      {children}
      {action && <span className="input-addon input-action">{action}</span>}
    </div>
  );
}

type Labelled = Guidance & { label: ReactNode; wrapper?: string };

export function TextField({
  label,
  hint,
  error,
  marker,
  l,
  field,
  wrapper,
  icon,
  id: given,
  ...props
}: Labelled & ComponentProps<"input"> & { icon?: IconName }) {
  const auto = useId();
  const id = given ?? auto;
  const input = (
    <Input id={id} {...props} {...described(id, { hint, error }, props["aria-describedby"], props["aria-invalid"])} />
  );
  return (
    <FormField
      id={id}
      label={label}
      hint={hint}
      error={error}
      marker={marker}
      l={l}
      field={field}
      className={wrapper}
      disabled={props.disabled}
      readOnly={props.readOnly}
    >
      {icon ? <InputGroup icon={icon}>{input}</InputGroup> : input}
    </FormField>
  );
}

export function TextareaField({
  label,
  hint,
  error,
  marker,
  l,
  field,
  wrapper,
  id: given,
  ...props
}: Labelled & ComponentProps<"textarea">) {
  const auto = useId();
  const id = given ?? auto;
  return (
    <FormField
      id={id}
      label={label}
      hint={hint}
      error={error}
      marker={marker}
      l={l}
      field={field}
      className={wrapper}
      disabled={props.disabled}
      readOnly={props.readOnly}
    >
      <Textarea
        id={id}
        {...props}
        {...described(id, { hint, error }, props["aria-describedby"], props["aria-invalid"])}
      />
    </FormField>
  );
}

/** Search input with a branded clear action. Works controlled or uncontrolled. */
export function SearchField({
  label,
  wrapper,
  hint,
  error,
  marker,
  l,
  field,
  clearLabel,
  value,
  defaultValue = "",
  onValueChange,
  ...props
}: Labelled &
  Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange"> & {
    clearLabel: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
  }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [own, setOwn] = useFormValue(defaultValue, input);
  const current = value ?? own;
  const change = (next: string) => {
    setOwn(next);
    onValueChange?.(next);
  };
  return (
    <FormField
      id={id}
      label={label}
      hint={hint}
      error={error}
      marker={marker}
      l={l}
      field={field}
      className={wrapper}
      disabled={props.disabled}
      readOnly={props.readOnly}
    >
      <InputGroup
        icon="search"
        action={
          current && !props.disabled && !props.readOnly ? (
            <IconButton
              variant="ghost"
              icon="cross"
              glyph={16}
              label={clearLabel}
              onClick={() => {
                change("");
                input.current?.focus();
              }}
            />
          ) : undefined
        }
      >
        <Input
          {...props}
          {...described(id, { hint, error }, props["aria-describedby"], props["aria-invalid"])}
          ref={input}
          id={id}
          type="search"
          value={current}
          onChange={(event) => change(event.target.value)}
        />
      </InputGroup>
    </FormField>
  );
}
