"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { TextField } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { guidance, roles, ui } from "./content";
import { focusField, Modal, Submit } from "./Dialogs";

type Problems = Record<string, string | undefined>;

const email = z.email().max(254);
const emailProblem = (value: string) =>
  !value.trim()
    ? guidance.email.missing
    : email.safeParse(value.trim().toLowerCase()).success
      ? undefined
      : guidance.email.error;

/** Sign-in and recovery form. The server still decides whether the account is valid. */
export function AccessForm({
  action,
  accounts,
  children,
}: {
  action: (data: FormData) => Promise<void>;
  accounts?: Record<string, string>;
  children: ReactNode;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [account, setAccount] = useState("");
  const [error, setError] = useState<string>();
  function check(event: FormEvent) {
    if (!accounts || account) return;
    event.preventDefault();
    setError(guidance.account.error);
    focusField(form.current, "account");
  }
  return (
    <form ref={form} className="stack staff-form" action={action} noValidate onSubmit={check}>
      {accounts && (
        <Select
          l="en"
          name="account"
          label={ui.account}
          options={accounts}
          value={account}
          required
          submit
          marker="required"
          placeholder={guidance.account.placeholder}
          error={error}
          onChange={(next) => {
            setAccount(next);
            setError(undefined);
          }}
        />
      )}
      {children}
    </form>
  );
}

export function InviteForm({ action }: { action: (data: FormData) => Promise<void> }) {
  return (
    <Modal
      label={ui.invite}
      description={ui.inviteCopy}
      render={(close) => (
        <InviteFields
          action={async (data) => {
            try {
              await action(data);
            } finally {
              close();
            }
          }}
        />
      )}
    />
  );
}

function InviteFields({ action }: { action: (data: FormData) => Promise<void> }) {
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState({ email: "", role: "" });
  const [errors, setErrors] = useState<Problems>({});
  const validate = (v: typeof values): Problems => ({
    email: emailProblem(v.email),
    role: v.role ? undefined : guidance.role.error,
  });
  function update(key: keyof typeof values, value: string) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (errors[key] && !validate(next)[key]) setErrors({ ...errors, [key]: undefined });
  }
  return (
    <form
      ref={form}
      className="field-group"
      action={action}
      noValidate
      onSubmit={(event) => {
        const found = validate(values);
        setErrors(found);
        const first = Object.keys(found).find((key) => found[key]);
        if (!first) return;
        event.preventDefault();
        focusField(form.current, first);
      }}
    >
      <TextField
        label={ui.email}
        icon="email"
        type="email"
        name="email"
        required
        maxLength={254}
        autoComplete="off"
        marker="required"
        placeholder={guidance.email.placeholder}
        hint={guidance.email.hint}
        error={errors.email}
        value={values.email}
        onChange={(event) => update("email", event.target.value)}
        onBlur={(event) => {
          if (values.email.trim() && !(event.relatedTarget as Element | null)?.closest(".action"))
            setErrors({ ...errors, email: emailProblem(values.email) });
        }}
      />
      <Select
        l="en"
        name="role"
        label={ui.role}
        options={roles}
        value={values.role}
        required
        submit
        marker="required"
        placeholder={guidance.role.placeholder}
        hint={guidance.role.hint}
        error={errors.role}
        onChange={(next) => update("role", next)}
      />
      <Submit>{ui.addStaff}</Submit>
    </form>
  );
}
