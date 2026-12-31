"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/shadcn/button";
import { access, demoAccess, fill, guidance, password as copy, ui } from "@/messages/staff";
import { focusField, PasswordField, TextField } from "./fields";
import { forget } from "./preview";
import { Submit } from "./Submit";

const address = z.email();

/** Sign-in and recovery form. The server still decides whether the account is valid. */
export function AccessForm({
  action,
  button,
  busy,
  withPassword,
  demo,
}: {
  action: (data: FormData) => Promise<void>;
  button: string;
  busy: string;
  withPassword: boolean;
  /** Accounts that fill in the form with one click while sign-in is simulated. */
  demo: { email: string; name: string }[];
}) {
  const form = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  useEffect(forget, []);
  const wrongEmail = !address.safeParse(email.trim()).success && guidance.email.error;
  const wrongPassword = withPassword && !password && copy.missing;
  return (
    <>
      <form
        ref={form}
        className="flex flex-col gap-6"
        action={action}
        noValidate
        onSubmit={(event) => {
          setTried(true);
          if (!wrongEmail && !wrongPassword) return;
          event.preventDefault();
          focusField(form.current, wrongEmail ? "email" : "password");
        }}
      >
        <TextField
          name="email"
          label={ui.email}
          type="email"
          autoComplete="username"
          placeholder={guidance.email.placeholder}
          value={email}
          error={(tried && wrongEmail) || undefined}
          onChange={setEmail}
        />
        {withPassword && (
          <div className="flex flex-col gap-3">
            <PasswordField
              field="password"
              label={copy.label}
              autoComplete="current-password"
              placeholder={copy.placeholder}
              value={password}
              error={(tried && wrongPassword) || undefined}
              onChange={setPassword}
            />
            <Button variant="link" className="h-auto self-end p-0" asChild>
              <Link href={access.login.link}>{access.login.linkText}</Link>
            </Button>
          </div>
        )}
        <Submit size="lg" busy={busy}>
          {button}
        </Submit>
      </form>
      {demo.length > 0 && (
        <section className="flex flex-col gap-3 rounded-2xl bg-card p-5">
          <h2 className="font-medium">{demoAccess.title}</h2>
          {withPassword && <p className="text-sm text-muted-foreground">{demoAccess.lead}</p>}
          <ul className="flex flex-wrap gap-2">
            {demo.map((account) => (
              <li key={account.email}>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEmail(account.email);
                    if (withPassword) setPassword(account.name);
                  }}
                >
                  {fill(demoAccess.fill, { name: account.name.toLowerCase() })}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
