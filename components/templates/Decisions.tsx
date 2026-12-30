"use client";
import { useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Checkbox, CheckboxGroup, Meter, RadioGroup } from "../ui/Choice";
import { TextField } from "../ui/Field";
import { routeId, href, slugOf, type Locale } from "@/content/routes";
import { categoryOfPurpose, pageTitle as title } from "@/content/registry";
import { destinationForService } from "@/content/destinations";
import { text } from "@/messages/site";
import { formText } from "@/messages/forms";
import { Consult, Share, useCarriedDestination, type Intent } from "../ui/Actions";
import { ShareIntent } from "../sections/PageCTA";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { SectionWrapper } from "../layout/Grid";

type Base = { l: Locale; id: number };
type Choices = Record<string, string>;
type List = { scope: string; roles: Record<string, { label: string; groups: { title: string; tasks: string[] }[] }> };
function intentFor(id: number, stage?: string, role?: string, destination?: string): Intent {
  if (id === routeId.entrepreneur && stage === "local") return { purpose: String(routeId.businessSetup) };
  return {
    purpose: String(id),
    destination: destinationForService(id) ?? (categoryOfPurpose(String(id))?.travels ? destination : undefined),
    stage: id === routeId.family ? undefined : stage,
    role: id === routeId.family ? role : role === "sponsor" || role === "employer" ? "helper" : undefined,
  };
}
function useSelection(id: number, stage?: string, role?: string, extra = "") {
  const share = useContext(ShareIntent);
  const destination = useCarriedDestination(id);
  const intent = useMemo(() => {
    const current = intentFor(id, stage, role, destination);
    const key = id === routeId.digitalSolutions ? "tools" : id === routeId.appointments ? "location" : undefined;
    if (key && extra) current[key] = extra;
    return current;
  }, [id, stage, role, extra, destination]);
  useEffect(() => share(intent), [share, intent]);
  return intent;
}
export function Decision({
  l,
  id,
  options,
  tips,
  question,
  list,
  initial,
}: Base & { options: Choices; tips: Choices; question: string; list?: List; initial?: string }) {
  const [option, set] = useState(initial && Object.hasOwn(options, initial) ? initial : Object.keys(options)[0]);
  const [extra, change] = useState("");
  const local = id === routeId.entrepreneur && option === "local";
  const intent = useSelection(id, option, option, extra);
  const extraKey = id === routeId.digitalSolutions ? "tools" : id === routeId.appointments ? "location" : undefined;
  const roles = list ? Object.keys(list.roles) : [];
  return (
    <SectionWrapper className="decision" aria-labelledby="decision-title">
      <div className="grid-12 inner-head">
        <h2 id="decision-title">{text(l, "situationTitle")}</h2>
        <div className="inner-head-side">
          <p>{text(l, "situationLead")}</p>
        </div>
      </div>
      <div className="grid-12 decision-panel">
        <div className="stack decision-choice">
          <RadioGroup
            l={l}
            name="choice"
            variant="tile"
            label={question}
            options={options}
            value={option}
            onChange={set}
          />
          {extraKey && (
            <TextField
              l={l}
              marker="optional"
              label={text(l, extraKey)}
              placeholder={formText(l, `${extraKey}Placeholder`)}
              hint={formText(l, `${extraKey}Hint`)}
              autoComplete="off"
              dir={extra ? "auto" : undefined}
              value={extra}
              onChange={(e) => change(e.target.value)}
              maxLength={100}
            />
          )}
        </div>
        <div className="decision-answer">
          <span className="badge-icon">
            <Icon name="idea" size={26} />
          </span>
          <div className="decision-tip" aria-live="polite">
            <h3 className="sr-only">{text(l, "situationTip")}</h3>
            <p key={option}>{tips[option]}</p>
          </div>
          {list && (
            <div className="links">
              {(id === routeId.family ? [option] : roles).map((role) => {
                const url = href(l, routeId.checklist, slugOf(local ? routeId.businessSetup : id));
                const query = new URLSearchParams(local ? {} : { role });
                if (!local && id !== routeId.family) query.set("stage", option);
                return (
                  <AnimatedTextLink variant="emphasis" key={role} href={url + (query.size ? "?" + query : "")}>
                    {id === routeId.family
                      ? text(l, "familyList")
                      : local
                        ? title(l, routeId.businessSetup)
                        : `${title(l, routeId.checklist)}: ${list.roles[role].label}`}
                  </AnimatedTextLink>
                );
              })}
            </div>
          )}
          <div className="actions">
            <Consult l={l} intent={intent} showArrow />
            <AnimatedTextLink variant="emphasis" href={href(l, routeId.contact)}>
              {title(l, routeId.contact)}
            </AnimatedTextLink>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
function subscribe(update: () => void) {
  window.addEventListener("bidayate-list", update);
  return () => window.removeEventListener("bidayate-list", update);
}
export function Tasks({ l, id, list, initial, stage }: Base & { list: List; initial?: string; stage?: string }) {
  const [role, set] = useState(initial && Object.hasOwn(list.roles, initial) ? initial : Object.keys(list.roles)[0]);
  useSelection(id, stage, role);
  const key = `bidayate-list:${id}:${role}`;
  const value = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(key) || "",
    () => "",
  );
  const groups = list.roles[role].groups;
  const total = groups.reduce((count, g) => count + g.tasks.length, 0);
  const checked = new Set(value.split(",").filter(Boolean));
  function save(next: Set<string>) {
    sessionStorage.setItem(key, [...next].join(","));
    window.dispatchEvent(new Event("bidayate-list"));
  }
  function change(next: string) {
    set(next);
    const url = new URL(location.href);
    url.searchParams.set("role", next);
    history.replaceState(null, "", url);
  }
  const fmt = new Intl.NumberFormat(l);
  return (
    <SectionWrapper id="tasks" layout="grid" className="tasks" aria-labelledby="tasks-title">
      <div className="stack tasks-side">
        <div className="copy">
          <h2 id="tasks-title">{text(l, "yourList")}</h2>
          <p>{text(l, "listLead")}</p>
        </div>
        {Object.keys(list.roles).length > 1 && (
          <RadioGroup
            l={l}
            name="role"
            variant="tile"
            label={text(l, "role")}
            options={Object.fromEntries(Object.entries(list.roles).map(([k, v]) => [k, v.label]))}
            value={role}
            onChange={change}
          />
        )}
        <div className="row task-progress">
          <div className="meter-group">
            <Meter
              max={total}
              value={checked.size}
              label={text(l, "checklistProgress")
                .replace("{completed}", fmt.format(checked.size))
                .replace("{total}", fmt.format(total))}
              valueLabel={text(l, "checklistProgress")
                .replace("{completed}", fmt.format(checked.size))
                .replace("{total}", fmt.format(total))}
            />
            <bdi aria-live="polite">
              {text(l, "checklistProgress")
                .replace("{completed}", fmt.format(checked.size))
                .replace("{total}", fmt.format(total))}
            </bdi>
          </div>
          <Button variant="text" onClick={() => save(new Set())}>
            {text(l, "resetChecklist")}
          </Button>
        </div>
        {checked.size === total && total > 0 && <p>{text(l, "listDone")}</p>}
        <Share l={l} />
        <p className="help-note">
          <Icon name="info" />
          {text(l, "review")}
        </p>
        <AnimatedTextLink href={href(l, id)}>{title(l, id)}</AnimatedTextLink>
      </div>
      <div className="tasks-list">
        {groups.map((g, i) => (
          <div key={g.title} className="tasks-group">
            <CheckboxGroup label={g.title}>
              {g.tasks.map((task, j) => {
                const k = `${i}:${j}`;
                return (
                  <Checkbox
                    key={k}
                    variant="card"
                    checked={checked.has(k)}
                    onChange={(on) => {
                      const next = new Set(checked);
                      if (on) next.add(k);
                      else next.delete(k);
                      save(next);
                    }}
                  >
                    {task}
                  </Checkbox>
                );
              })}
            </CheckboxGroup>
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}
