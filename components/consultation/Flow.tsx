"use client";

import { useRouter } from "next/navigation";
import { Steps } from "@/components/ui/Choice";
import { Notice } from "@/components/ui/Notice";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { routeId, href, title, type Locale } from "@/content/routes";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { PageHero } from "@/components/sections/PageHero";
import { AnimatedTextLink } from "@/components/ui/AnimatedTextLink";
import { duration } from "@/lib/motion";
import {
  change,
  draft,
  groups,
  initialFields,
  project,
  validate,
  type Draft,
  type Errors,
  type Key,
  type Step,
} from "@/lib/intake";
import { uuid } from "@/lib/id";
import { stepIntro } from "@/lib/guidance";
import { intake } from "@/messages/intake";
import { text as copy } from "@/messages/site";
import { wizardText } from "@/messages/wizard";
import { Fields } from "./Fields";
import styles from "./intake.module.css";

type Props = { locale: Locale; lists: number[] };
const draftKey = "bidayate-draft";
const receiptKey = "bidayate-receipt";
const intentKey = "bidayate-intent";

function read(key: string): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function start(locale: Locale, reset = false): Draft {
  if (!reset && sessionStorage.getItem(intentKey) === null) {
    const saved = draft.safeParse(read(draftKey));
    if (saved.success) return saved.data;
  }
  const fields = initialFields(locale, reset ? null : read(intentKey));
  sessionStorage.removeItem(intentKey);
  sessionStorage.removeItem(receiptKey);
  sessionStorage.removeItem(draftKey);
  const entry: Draft = { fields, step: 0, id: uuid() };
  if (!reset) sessionStorage.setItem(draftKey, JSON.stringify(entry));
  return entry;
}

export function Consultation({ locale, lists }: Props) {
  const [entry, setEntry] = useState<Draft | null>(null);
  const [step, setStep] = useState<Step>(0);
  useEffect(() => {
    function load() {
      setEntry(start(locale));
    }
    load();
    window.addEventListener("bidayate-start", load);
    window.addEventListener("pageshow", load);
    return () => {
      window.removeEventListener("bidayate-start", load);
      window.removeEventListener("pageshow", load);
    };
  }, [locale]);

  return (
    <>
      <div className="page-hero">
        <Breadcrumb l={locale} id={routeId.consultation} current={title(locale, routeId.consultation)} />
        <section
          id="request"
          className={`${styles.flow} ${styles.layout} grid-12`}
          data-lenis-prevent
          aria-labelledby="request-title"
        >
          <div className={styles.side}>
            <h1 id="request-title">{title(locale, routeId.consultation)}</h1>
            <p>{intake[locale].intro}</p>
            <div className={styles.track}>
              <ol className={styles.rail} aria-hidden="true">
                {([0, 1, 2, 3] as const).map((i) => (
                  <li key={i} data-state={i < step ? "done" : i === step ? "current" : "todo"}>
                    <span className={styles.dot}>{i < step ? <Icon name="tick" size={20} /> : i + 1}</span>
                    <strong>{intake[locale].steps[i]}</strong>
                  </li>
                ))}
              </ol>
              <div className={styles.lane} data-plane-lane aria-hidden="true" />
            </div>
          </div>
          <div className={styles.panel} data-plane-quiet>
            {entry && (
              <RequestForm
                key={entry.id}
                locale={locale}
                lists={lists}
                entry={entry}
                reset={() => setEntry(start(locale, true))}
                moved={setStep}
              />
            )}
          </div>
        </section>
      </div>
    </>
  );
}

function RequestForm({
  locale,
  lists,
  entry,
  reset,
  moved,
}: Props & { entry: Draft; reset: () => void; moved: (step: Step) => void }) {
  const router = useRouter();
  const text = intake[locale];
  const [current, setCurrent] = useState(entry);
  const { step, fields, id } = current;
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"ready" | "sending" | "failed">("ready");
  const [motion, setMotion] = useState<"forward" | "back">();
  const pending = useRef<AbortController | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = status === "sending";
  const stepText = text.step.replace("{step}", String(step + 1));

  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => moved(step), [step, moved]);

  function save(next: Draft) {
    sessionStorage.setItem(draftKey, JSON.stringify(next));
    setCurrent(next);
    setStatus("ready");
  }

  function update(key: Key, value: string) {
    const next = change(fields, key, value);
    save({ ...current, fields: next });
    const flow = key === "purpose" || key === "category";
    if (flow) setErrors({});
    // An error clears as soon as the answer is valid again.
    else if (errors[key] && !validate(next, step)[key]) setErrors({ ...errors, [key]: undefined });
  }

  // Leaving a field checks what was typed. Empty fields wait for Continue.
  function check(key: Key, next: EventTarget | null) {
    // Buttons validate or leave on their own; shifting the layout now would lose the click.
    if (next instanceof Element && next.closest(".action")) return;
    if (!fields[key]?.trim()) return;
    const problem = validate(fields, step)[key];
    if (problem) setErrors((now) => ({ ...now, [key]: problem }));
  }

  function go(next: Step) {
    setMotion(next < step ? "back" : "forward");
    setErrors({});
    save({ ...current, step: next });
    requestAnimationFrame(() => {
      // Keep focus where it is if the visitor has already reached a field.
      if (document.activeElement?.matches("form :is([name],[data-field])")) return;
      heading.current?.focus({ preventScroll: true });
      const top = form.current?.getBoundingClientRect().top ?? 0;
      if (top < 96 || top > innerHeight / 2) form.current?.scrollIntoView({ block: "start" });
    });
  }

  async function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const invalid = validate(fields, step === 3 ? undefined : step);
    const first = Object.keys(invalid)[0] as Key | undefined;
    if (first) {
      const target = groups(fields.purpose, fields.category).findIndex((group) => group.includes(first));
      if (target !== step) go(target as Step);
      setErrors(invalid);
      requestAnimationFrame(() => {
        const control = form.current?.querySelector<HTMLElement>(`[name="${first}"],[data-field="${first}"]`);
        control?.focus({ preventScroll: true });
        control?.scrollIntoView({ block: "center" });
      });
      return;
    }
    if (step < 3) return go((step + 1) as Step);

    const controller = new AbortController();
    pending.current = controller;
    setStatus("sending");
    try {
      const response = await fetch("/api/consultation/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, fields: project(fields) }),
        signal: controller.signal,
      });
      if (!response.ok || !(await response.json()).ok) throw new Error();
      if (controller.signal.aborted) return;
      sessionStorage.removeItem(draftKey);
      const checklist = lists.find((id) => String(id) === fields.purpose);
      sessionStorage.setItem(receiptKey, JSON.stringify(checklist ?? true));
      router.replace(href(locale, routeId.confirmation));
    } catch {
      pending.current = null;
      if (!controller.signal.aborted) setStatus("failed");
    }
  }

  return (
    <form ref={form} method="post" autoComplete="on" noValidate onSubmit={advance}>
      <div className={styles.progress}>
        <Steps
          max={4}
          value={step + 1}
          label={title(locale, routeId.consultation)}
          valueLabel={`${stepText}: ${text.steps[step]}`}
        />
      </div>
      <p className="sr-only" role="status" data-sending>
        {busy ? text.sending : ""}
      </p>
      <fieldset key={step} className={styles.step} aria-labelledby="step-title" data-motion={motion} aria-busy={busy}>
        <div className={styles.top}>
          <h2 id="step-title" ref={heading} tabIndex={-1} aria-current="step">
            <span className="sr-only">{stepText}</span> {wizardText(locale, `title${step}`)}
          </h2>
        </div>
        <p>{stepIntro(locale, step, fields)}</p>
        <fieldset className={styles.body} disabled={busy}>
          <Fields locale={locale} fields={fields} errors={errors} update={update} check={check} edit={go} step={step} />
        </fieldset>
        {status === "failed" && (
          <Notice tone="error" className={styles.alert}>
            <strong>{text.failed}</strong>
            <p>{text.recovery}</p>
          </Notice>
        )}
        <div className={`actions ${styles.actions}`} data-closing="form">
          {step > 0 && (
            <Button variant="inverse" size="large" disabled={busy} onClick={() => go((step - 1) as Step)}>
              <Icon name="back" />
              {text.back}
            </Button>
          )}
          <Button
            type="submit"
            size="large"
            loading={busy ? text.sending : undefined}
            spinner={busy ? <Spinner /> : undefined}
            reserve={step === 3 ? [text.sending, status === "failed" ? text.send : text.retry] : undefined}
          >
            {step < 3 ? (
              <>
                {text.next}
                <Icon name="arrow" />
              </>
            ) : status === "failed" ? (
              text.retry
            ) : (
              <>
                {text.send}
                <Icon name="send" />
              </>
            )}
          </Button>
        </div>
        <div className={styles.reset}>
          <Button variant="text" size="small" disabled={busy} onClick={reset}>
            {text.reset}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}

/** Appears only when a response is slow. */
function Spinner() {
  const [shown, show] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => show(true), duration.feedback);
    return () => clearTimeout(timer);
  }, []);
  return shown ? <Icon name="spinner" size={18} /> : null;
}

function subscribeReceipt(notify: () => void) {
  window.addEventListener("pageshow", notify);
  return () => window.removeEventListener("pageshow", notify);
}

export function Receipt({ locale, lists }: Props) {
  const receipt = useSyncExternalStore(
    subscribeReceipt,
    () => {
      const value = read(receiptKey);
      return typeof value === "number" && lists.includes(value) ? value : value === true;
    },
    () => null,
  );
  const success = receipt === null ? null : Boolean(receipt);
  const text = intake[locale];
  return (
    <section
      id="request"
      className={`${styles.flow} ${styles.receipt}`}
      aria-live="polite"
      data-success={success || undefined}
    >
      <PageHero
        l={locale}
        id={routeId.confirmation}
        heading={success === null ? title(locale, routeId.confirmation) : success ? text.received : text.empty}
        lead={success === null ? undefined : success ? text.receipt : text.missing}
      >
        {success && <p>{text.after}</p>}
        {success !== null && (
          <div className="actions" data-closing="receipt">
            <Button showArrow href={href(locale, success ? 1 : 28)}>
              {success ? copy(locale, "lostHome") : title(locale, routeId.consultation)}
            </Button>
            {success && (
              <Button variant="secondary" href={href(locale, routeId.resources)}>
                {text.prepare}
              </Button>
            )}
          </div>
        )}
        {success && (
          <div className="links">
            {typeof receipt === "number" && (
              <AnimatedTextLink href={href(locale, routeId.checklists)}>
                {title(locale, routeId.checklists)}
              </AnimatedTextLink>
            )}
            <AnimatedTextLink href={href(locale, routeId.contact)}>{text.corrections}</AnimatedTextLink>
            <AnimatedTextLink href={href(locale, routeId.home)}>{title(locale, routeId.home)}</AnimatedTextLink>
          </div>
        )}
      </PageHero>
    </section>
  );
}
