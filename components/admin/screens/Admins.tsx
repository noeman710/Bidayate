"use client";

import Link from "next/link";
import { startTransition, useRef, useState } from "react";
import { Link2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { z } from "zod";
import { invite, remove, restore } from "@/app/admin/actions";
import { Avatar, AvatarFallback } from "@/components/shadcn/avatar";
import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { paths } from "@/content/staff";
import type { Staff } from "@/lib/backend/types";
import { fill, common, guidance, roles, ui } from "@/messages/staff";
import { Confirm } from "../Confirm";
import { ChoiceField, focusField, TextField } from "../fields";
import { Page, Status } from "../Page";
import { Submit } from "../Submit";
import { useCleanAddress } from "../useCleanAddress";

export function Admins({
  people,
  notice,
  canRestore,
  adding,
}: {
  people: Staff[];
  notice?: string | string[];
  canRestore: boolean;
  /** Starts with the form for a new administrator. */
  adding: boolean;
}) {
  const supers = people.filter((person) => !person.pending && person.role === "super");
  return (
    <Page area="admins" notice={notice} action={<Invite adding={adding} />}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{ui.email}</TableHead>
            <TableHead className="hidden sm:table-cell">{ui.role}</TableHead>
            <TableHead className="hidden sm:table-cell">{ui.status}</TableHead>
            <TableHead>
              <span className="sr-only">{ui.action}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {people.map((person) => (
            <TableRow key={person.id}>
              <TableCell>
                <span className="flex items-center gap-3">
                  <Avatar className="max-sm:hidden">
                    <AvatarFallback className="bg-accent uppercase">{person.email.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium wrap-anywhere">{person.email}</span>
                </span>
              </TableCell>
              <TableCell className="hidden sm:table-cell">{roles[person.role]}</TableCell>
              <TableCell className="hidden sm:table-cell">
                <Status tone={person.pending ? "yellow" : "green"}>{person.pending ? ui.invited : ui.active}</Status>
              </TableCell>
              <TableCell className="text-right">
                {person.pending && (
                  <Button variant="secondary" size="sm" asChild>
                    <Link
                      href={paths.invitation(person.id)}
                      target="_blank"
                      aria-label={`${ui.openInvitation}: ${person.email}`}
                    >
                      <Link2 aria-hidden />
                      {ui.openInvitation}
                    </Link>
                  </Button>
                )}
                {supers.length === 1 && supers[0].id === person.id ? (
                  <span className="text-muted-foreground">{ui.last}</span>
                ) : (
                  <Confirm
                    title={common.removeTitle}
                    lead={fill(ui.removeCopy, { name: person.email })}
                    onConfirm={() => remove(person.id)}
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${ui.remove}: ${person.email}`}
                        title={ui.remove}
                        className="hover:text-destructive"
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    }
                  />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {canRestore && (
        <div>
          <Confirm
            title={`${ui.restore}?`}
            lead={ui.restoreCopy}
            onConfirm={restore}
            trigger={
              <Button variant="ghost" className="text-destructive hover:text-destructive">
                <RotateCcw aria-hidden />
                {ui.restore}
              </Button>
            }
          />
        </div>
      )}
    </Page>
  );
}

const address = z.email().max(254);
type Values = { email: string; role: string };

function check({ email, role }: Values): Partial<Values> {
  const typed = email.trim();
  return {
    ...(address.safeParse(typed.toLowerCase()).success
      ? {}
      : { email: typed ? guidance.email.error : guidance.email.missing }),
    ...(role ? {} : { role: guidance.role.error }),
  };
}

function Invite({ adding }: { adding: boolean }) {
  const [open, setOpen] = useState(adding);
  useCleanAddress(paths.admins, adding);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden />
          {ui.invite}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{ui.invite}</DialogTitle>
          <DialogDescription>{ui.inviteCopy}</DialogDescription>
        </DialogHeader>
        <InviteForm done={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function InviteForm({ done }: { done: () => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>({ email: "", role: "" });
  const [tried, setTried] = useState(false);
  const errors = tried ? check(values) : {};
  return (
    <form
      ref={form}
      className="flex flex-col gap-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const first = Object.keys(check(values))[0];
        setTried(true);
        if (first) return focusField(form.current, first);
        const data = new FormData(event.currentTarget);
        startTransition(() => invite(data));
        done();
      }}
    >
      <TextField
        label={ui.email}
        type="email"
        name="email"
        maxLength={254}
        autoComplete="off"
        placeholder={guidance.email.placeholder}
        hint={guidance.email.hint}
        error={errors.email}
        value={values.email}
        onChange={(email) => setValues({ ...values, email })}
      />
      <ChoiceField
        name="role"
        label={ui.role}
        options={roles}
        value={values.role}
        placeholder={guidance.role.placeholder}
        hint={guidance.role.hint}
        error={errors.role}
        onChange={(role) => setValues({ ...values, role })}
      />
      <Submit>{ui.addStaff}</Submit>
    </form>
  );
}
