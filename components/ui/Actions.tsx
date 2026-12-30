"use client";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { routeId, href, title, type Locale } from "@/content/routes";
import type { Intent } from "@/content/registry";
import { isCountry } from "@/content/destinations";
import { intent as timing } from "@/lib/motion";
import { AnimatedTextLink } from "./AnimatedTextLink";
import { text, type Key } from "@/messages/site";
import { Icon } from "./Icon";
import { Button } from "./Button";
import { FormField, Input } from "./Field";
export type { Intent };
const carried = "bidayate-destination";
const idle = () => () => {};
/** A whole row that navigates. `intent` starts a consultation with those answers.
 * `carry` ("page:destination") remembers the destination a visitor came from while they read one service page. */
export function TileLink({
  l,
  href: to,
  className,
  intent,
  carry,
  children,
  ...rest
}: { l: Locale; href: string; className: string; intent?: Intent; carry?: string; children: ReactNode } & {
  "data-destination"?: string;
}) {
  return (
    <Link
      {...rest}
      href={to}
      className={`tile-link ${className}`}
      onNavigate={() => {
        if (intent) startConsultation(l, intent);
        if (carry) sessionStorage.setItem(carried, carry);
      }}
    >
      {children}
    </Link>
  );
}
export function forgetDestination(page: number) {
  if (sessionStorage.getItem(carried)?.split(":")[0] !== String(page)) sessionStorage.removeItem(carried);
}
export function useCarriedDestination(id: number) {
  const value = useSyncExternalStore(
    idle,
    () => sessionStorage.getItem(carried) ?? "",
    () => "",
  );
  const [page, destination] = value.split(":");
  return page === String(id) ? (isCountry(destination) ? destination : undefined) : undefined;
}
export function startConsultation(l: Locale, intent: Intent) {
  sessionStorage.setItem("bidayate-intent", JSON.stringify(intent));
  if (location.pathname === href(l, routeId.consultation)) window.dispatchEvent(new Event("bidayate-start"));
}
export function Consult({
  l,
  intent = {},
  label,
  plain = false,
  showArrow = false,
  size,
  children,
  onChoose,
  name,
  inverse = false,
  row = false,
}: {
  name?: string;
  l: Locale;
  intent?: Intent;
  label?: Key;
  plain?: boolean;
  showArrow?: boolean;
  size?: "medium" | "large";
  children?: string;
  onChoose?: () => void;
  inverse?: boolean;
  row?: boolean;
}) {
  const caption = children ?? (label ? text(l, label) : title(l, routeId.consultation));
  const navigate = () => {
    startConsultation(l, intent);
    onChoose?.();
  };
  if (plain)
    return (
      <AnimatedTextLink
        href={href(l, routeId.consultation)}
        className="jump"
        variant={row ? "row" : "emphasis"}
        onNavigate={navigate}
        aria-label={name}
      >
        {caption}
      </AnimatedTextLink>
    );
  return (
    <Button
      href={href(l, routeId.consultation)}
      variant={inverse ? "inverse" : "primary"}
      size={size}
      showArrow={showArrow}
      onNavigate={navigate}
    >
      {caption}
    </Button>
  );
}
export function Share({ l }: { l: Locale }) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState("");
  const timer = useRef(0);
  const id = useId();
  useEffect(() => () => clearTimeout(timer.current), []);
  const idleLabel = (
    <>
      <Icon name="copy" />
      {text(l, "copy")}
    </>
  );
  const doneLabel = (
    <>
      <Icon name="check" />
      {text(l, "copied")}
    </>
  );
  async function copy() {
    // Only the public path is shared: no query, fragment or stored answers.
    const url = location.origin + location.pathname;
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(url);
      setFallback("");
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), timing.copied);
    } catch {
      setCopied(false);
      setFallback(url);
    }
  }
  return (
    <div className="share">
      <div className="actions">
        <Button variant="secondary" onClick={copy} reserve={[copied ? idleLabel : doneLabel]}>
          {copied ? doneLabel : idleLabel}
        </Button>
        <span className="sr-only" role="status">
          {copied ? text(l, "copied") : ""}
        </span>
      </div>
      {fallback && (
        <FormField id={id} alert label={text(l, "copyFailed")} className="share-fallback">
          <Input id={id} readOnly dir="ltr" value={fallback} onFocus={(e) => e.currentTarget.select()} />
        </FormField>
      )}
    </div>
  );
}
