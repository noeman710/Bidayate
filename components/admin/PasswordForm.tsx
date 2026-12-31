"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Check, CircleCheck } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { passwordRules, paths, type PasswordRule } from "@/content/staff";
import { password as copy, ui } from "@/messages/staff";
import { cn } from "cn";
import { focusField, PasswordField, TextField } from "./fields";
import { ToneIcon } from "./Page";
import { Submit } from "./Submit";

const rules = Object.keys(passwordRules) as PasswordRule[];
/** The meter's colour for each number of rules met. */
const levels = ["bg-red", "bg-red", "bg-orange", "bg-yellow", "bg-green"];

/**
 * Choosing a password, for a reset (with `action`) or an invitation (without: it only shows the result).
 * The password itself never leaves the browser yet. To connect it, give the first field a `name`.
 */
export function PasswordForm({
  email,
  action,
  button,
  busy,
}: {
  email?: string;
  action?: (data: FormData) => Promise<void>;
  button: string;
  busy: string;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  const met = rules.filter((rule) => passwordRules[rule].test(next));
  const weak = met.length < rules.length;

  if (done)
    return (
      <div role="status" className="flex flex-col items-start gap-5 rounded-2xl bg-card p-6">
        <ToneIcon tone="green">
          <CircleCheck />
        </ToneIcon>
        <div className="flex flex-col gap-1.5">
          <h2 className="text-xl font-medium">{copy.done}</h2>
          <p className="text-sm text-muted-foreground">{copy.donePreview}</p>
        </div>
        <Button asChild>
          <Link href={paths.login}>{copy.toLogin}</Link>
        </Button>
      </div>
    );
  return (
    <form
      ref={form}
      className="flex flex-col gap-6"
      action={action}
      noValidate
      onSubmit={(event) => {
        setTried(true);
        if (weak || next !== again) {
          event.preventDefault();
          focusField(form.current, weak ? "next" : "again");
        } else if (!action) {
          event.preventDefault();
          setDone(true);
        }
      }}
    >
      {email && (
        <TextField label={ui.email} type="email" autoComplete="username" readOnly value={email} onChange={() => {}} />
      )}
      <PasswordField
        field="next"
        label={copy.next}
        autoComplete="new-password"
        placeholder={copy.nextPlaceholder}
        value={next}
        error={tried && weak ? copy.weak : undefined}
        onChange={setNext}
      />
      <div className="flex flex-col gap-3">
        <div
          role="meter"
          aria-label={copy.strength}
          aria-valuemin={0}
          aria-valuemax={rules.length}
          aria-valuenow={met.length}
          aria-valuetext={copy.levels[met.length]}
          className="flex gap-1.5"
        >
          {rules.map((rule, i) => (
            <span
              key={rule}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                next && i < Math.max(1, met.length) ? levels[met.length] : "bg-accent",
              )}
            />
          ))}
        </div>
        <ul className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
          {rules.map((rule) => {
            const ok = met.includes(rule);
            return (
              <li key={rule} className={cn("flex items-center gap-2", ok ? "text-green-ink" : "text-muted-foreground")}>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-4.5 shrink-0 place-items-center rounded-full [&>svg]:size-3",
                    ok ? "bg-green text-background" : "bg-accent text-transparent",
                  )}
                >
                  <Check />
                </span>
                {copy.rules[rule]}
              </li>
            );
          })}
        </ul>
      </div>
      <PasswordField
        field="again"
        label={copy.repeat}
        autoComplete="new-password"
        placeholder={copy.repeatPlaceholder}
        value={again}
        error={tried && !weak && next !== again ? copy.different : undefined}
        onChange={setAgain}
      />
      <Submit size="lg" busy={busy}>
        {button}
      </Submit>
    </form>
  );
}
