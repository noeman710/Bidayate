"use client";

import { useState } from "react";
import { CircleCheck, FileText, ListChecks, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/shadcn/card";
import { paths } from "@/content/staff";
import type { Locale } from "@/content/routes";
import type { ChecklistItem, ChecklistRole } from "@/lib/admin/types";
import { isWritten, say } from "@/lib/admin/names";
import { uuid } from "@/lib/id";
import { common, fill, panel } from "@/messages/staff";
import { EditSheet } from "../EditSheet";
import { blank, LocalizedField } from "../fields";
import { Pending, WriteOnce } from "../WriteOnce";
import { Nothing } from "../Nothing";
import { Page } from "../Page";
import { useCollection } from "../preview";
import { useCleanAddress } from "../useCleanAddress";
import { RowActions } from "./RowActions";

type Group = ChecklistRole["groups"][number];

const copy = panel.checklists;
const newGroup = (): Group => ({ title: blank(), tasks: blank() });
const newRole = (): ChecklistRole => ({ id: uuid(), label: blank(), groups: [newGroup()] });
const newList = (): ChecklistItem => ({ id: uuid(), name: blank(), scope: blank(), roles: [newRole()] });
const texts = ({ name, scope, roles }: ChecklistItem) => [
  name,
  scope,
  ...roles.flatMap(({ label, groups }) => [label, ...groups.flatMap(({ title, tasks }) => [title, tasks])]),
];
const replace = <T,>(items: T[], at: number, next: T) => items.map((old, i) => (i === at ? next : old));
const without = <T,>(items: T[], at: number) => items.filter((_, i) => i !== at);
const tasksIn = (role: ChecklistRole) =>
  role.groups.reduce(
    (sum, group) =>
      sum +
      say(group.tasks)
        .split("\n")
        .filter((task) => task.trim()).length,
    0,
  );

export function Checklists({
  initial,
  adding,
}: {
  initial: ChecklistItem[];
  /** Starts with the form for a new checklist. */
  adding: boolean;
}) {
  const { items, save, remove } = useCollection("checklists", initial);
  const [editing, setEditing] = useState<ChecklistItem | undefined>(() => (adding ? newList() : undefined));
  useCleanAddress(paths.checklists, adding);
  const add = (
    <Button onClick={() => setEditing(newList())}>
      <Plus aria-hidden />
      {copy.add}
    </Button>
  );
  return (
    <Page area="checklists" action={items.length > 0 && add}>
      {!items.length && (
        <Nothing icons={[ListChecks, FileText, CircleCheck]} title={copy.empty} lead={copy.emptyLead}>
          {add}
        </Nothing>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.id}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>
                  <h2>{say(item.name)}</h2>
                </CardTitle>
                <CardAction>
                  <RowActions
                    name={say(item.name)}
                    address={item.address}
                    onEdit={() => setEditing(item)}
                    onRemove={() => remove(item.id, say(item.name))}
                  />
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col items-start gap-3">
                <Pending item={item} />
                <ul className="flex flex-col gap-2 self-stretch">
                  {item.roles.map((role) => (
                    <li key={role.id} className="rounded-xl bg-background px-4 py-3">
                      <span className="font-medium">{say(role.label)}</span>
                      <CardDescription>
                        {fill(copy.count, { groups: role.groups.length, tasks: tasksIn(role) })}
                      </CardDescription>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
      <EditSheet
        item={editing}
        title={(item) => (say(item.name) ? fill(common.editItem, { name: say(item.name) }) : copy.add)}
        ready={(item) => isWritten(item, texts(item))}
        onClose={() => setEditing(undefined)}
        onSave={(item) => save(item, say(item.name))}
      >
        {(draft, set) => (
          <WriteOnce draft={draft} set={set}>
            {(l, write) => (
              <>
                <LocalizedField
                  l={l}
                  label={copy.name}
                  placeholder={copy.namePlaceholder}
                  value={draft.name}
                  onChange={(name) => write({ name })}
                />
                <LocalizedField
                  l={l}
                  long
                  label={copy.lead}
                  value={draft.scope}
                  onChange={(scope) => write({ scope })}
                />
                {draft.roles.map((role, i) => (
                  <Role
                    key={role.id}
                    l={l}
                    role={role}
                    number={i + 1}
                    onWrite={(next) => write({ roles: replace(draft.roles, i, next) })}
                    // Removing needs no new translation.
                    onTrim={(next) => set({ roles: replace(draft.roles, i, next) })}
                    onRemove={draft.roles.length > 1 ? () => set({ roles: without(draft.roles, i) }) : undefined}
                  />
                ))}
                <Button
                  type="button"
                  variant="secondary"
                  className="self-start"
                  onClick={() => write({ roles: [...draft.roles, newRole()] })}
                >
                  <Plus aria-hidden />
                  {copy.addRole}
                </Button>
              </>
            )}
          </WriteOnce>
        )}
      </EditSheet>
    </Page>
  );
}

/** The tasks of one kind of person, in groups. */
function Role({
  l,
  role,
  number,
  onWrite,
  onTrim,
  onRemove,
}: {
  l: Locale;
  role: ChecklistRole;
  number: number;
  onWrite: (role: ChecklistRole) => void;
  onTrim: (role: ChecklistRole) => void;
  onRemove?: () => void;
}) {
  const edit = (at: number, patch: Partial<Group>) =>
    onWrite({ ...role, groups: replace(role.groups, at, { ...role.groups[at], ...patch }) });
  return (
    <div className="flex flex-col gap-5 rounded-2xl bg-muted p-5" data-role>
      <LocalizedField
        l={l}
        label={copy.who}
        placeholder={copy.whoPlaceholder}
        value={role.label}
        onChange={(label) => onWrite({ ...role, label })}
      />
      {role.groups.map((group, i) => (
        <div key={i} className="flex flex-col gap-4 rounded-xl bg-background p-4">
          <LocalizedField
            l={l}
            label={copy.group}
            placeholder={copy.groupPlaceholder}
            value={group.title}
            onChange={(title) => edit(i, { title })}
          />
          <LocalizedField
            l={l}
            long
            label={copy.tasks}
            hint={copy.tasksLead}
            placeholder={copy.tasksPlaceholder}
            value={group.tasks}
            onChange={(tasks) => edit(i, { tasks })}
          />
          {role.groups.length > 1 && (
            <Remove
              label={copy.removeGroup}
              number={i + 1}
              onClick={() => onTrim({ ...role, groups: without(role.groups, i) })}
            />
          )}
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onWrite({ ...role, groups: [...role.groups, newGroup()] })}
        >
          <Plus aria-hidden />
          {copy.addGroup}
        </Button>
        {onRemove && <Remove label={copy.removeRole} number={number} onClick={onRemove} />}
      </div>
    </div>
  );
}

const Remove = ({ label, number, onClick }: { label: string; number: number; onClick: () => void }) => (
  <Button
    type="button"
    variant="ghost"
    size="sm"
    className="self-end text-destructive hover:text-destructive"
    aria-label={fill(label, { number })}
    onClick={onClick}
  >
    <Trash2 aria-hidden />
    {fill(label, { number: "" }).trim()}
  </Button>
);
