"use client";

import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button, IconButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ConfirmContent, ConfirmModal, Modal as Shared, ModalClose, ModalContent } from "@/components/ui/Surfaces";
import { ui } from "./content";

export function Submit({
  children,
  busy = ui.pending,
  secondary = false,
  destructive = false,
  name,
  value,
}: {
  children: ReactNode;
  busy?: string;
  secondary?: boolean;
  destructive?: boolean;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      variant={destructive ? "destructive" : secondary ? "secondary" : "primary"}
      aria-live="polite"
    >
      {pending ? busy : children}
    </Button>
  );
}

export function SidebarSheet({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Shared.Root open={open} onOpenChange={setOpen}>
      <Shared.Trigger asChild>
        <IconButton icon="menu" size="small" className="staff-trigger" label={ui.menu} />
      </Shared.Trigger>
      <ModalContent
        sheet
        className="staff-sheet"
        aria-describedby={undefined}
        onClick={(event) => {
          if ((event.target as Element).closest("a")) setOpen(false);
        }}
      >
        <Shared.Title className="sr-only">{ui.workspace}</Shared.Title>
        <ModalClose className="staff-close" label={ui.close} />
        {children}
      </ModalContent>
    </Shared.Root>
  );
}

export const focusField = (form: HTMLFormElement | null, name: string) =>
  form
    ?.querySelector<HTMLElement>(`[data-field="${name}"], :is(input:not([type=hidden]), textarea)[name="${name}"]`)
    ?.focus();

export function Modal({
  label,
  description,
  children,
  action,
  render,
}: {
  label: string;
  description?: string;
  children?: ReactNode;
  action?: (data: FormData) => Promise<void>;
  /** Renders a self-managed form that can close the dialog. */
  render?: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const preview = !action && !render;
  return (
    <Shared.Root open={open} onOpenChange={setOpen}>
      <Shared.Trigger asChild>
        <Button variant={preview ? "secondary" : "primary"}>
          {!preview && <Icon name="plus" />}
          {label}
        </Button>
      </Shared.Trigger>
      <ModalContent
        className={preview ? "staff-preview" : ""}
        {...(!description ? { "aria-describedby": undefined } : {})}
      >
        <header className="row">
          <Shared.Title>{label}</Shared.Title>
          <ModalClose label={ui.close} />
        </header>
        {description && <Shared.Description>{description}</Shared.Description>}
        {action ? (
          <form
            className="stack"
            action={async (data) => {
              try {
                await action(data);
              } finally {
                setOpen(false);
              }
            }}
          >
            {children}
          </form>
        ) : render ? (
          render(() => setOpen(false))
        ) : (
          children
        )}
      </ModalContent>
    </Shared.Root>
  );
}

export function Confirm({
  label,
  description,
  subject,
  action,
}: {
  label: string;
  description: string;
  subject?: string;
  action: () => Promise<void>;
}) {
  return (
    <ConfirmModal.Root>
      <ConfirmModal.Trigger asChild>
        <Button variant="danger" size="small">
          {label}
        </Button>
      </ConfirmModal.Trigger>
      <ConfirmContent>
        <ConfirmModal.Title>{label}?</ConfirmModal.Title>
        <ConfirmModal.Description>
          {description} <bdi>{subject}</bdi>
        </ConfirmModal.Description>
        <form action={action} className="staff-footer actions">
          <ConfirmModal.Cancel asChild>
            <Button variant="secondary">{ui.cancel}</Button>
          </ConfirmModal.Cancel>
          <Submit destructive>{ui.confirm}</Submit>
        </form>
      </ConfirmContent>
    </ConfirmModal.Root>
  );
}
