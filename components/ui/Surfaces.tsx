"use client";

import { Accordion, AlertDialog, Dialog } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { IconButton } from "./Button";
import { Icon } from "./Icon";

export const AccordionRoot = Accordion.Root;

/** One disclosure item. Layout context (FAQ) sets its spacing. */
export function AccordionItem({
  value,
  title,
  glyph = 20,
  plus = false,
  children,
}: {
  value: string;
  title: ReactNode;
  glyph?: number;
  plus?: boolean;
  children: ReactNode;
}) {
  return (
    <Accordion.Item value={value} data-slot="accordion-item">
      <Accordion.Header>
        <Accordion.Trigger className="accordion-trigger" data-slot="accordion-trigger">
          {title}
          {plus ? (
            <span className="accordion-plus" aria-hidden="true">
              <Icon name="plus" size={glyph} />
            </span>
          ) : (
            <Icon name="down" size={glyph} />
          )}
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="accordion-panel" data-slot="accordion-content">
        {children}
      </Accordion.Content>
    </Accordion.Item>
  );
}

export const Modal = {
  Root: Dialog.Root,
  Trigger: Dialog.Trigger,
  Title: Dialog.Title,
  Description: Dialog.Description,
  Close: Dialog.Close,
};

export function ModalClose({ label, className }: { label: string; className?: string }) {
  return (
    <Dialog.Close asChild>
      <IconButton icon="cross" label={label} size="small" className={className} />
    </Dialog.Close>
  );
}

export function ModalContent({
  className,
  sheet,
  ...props
}: ComponentProps<typeof Dialog.Content> & { sheet?: boolean }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="veil" />
      <Dialog.Content
        {...props}
        data-slot={sheet ? "sheet-content" : "dialog-content"}
        data-lenis-prevent
        className={`${sheet ? "drawer" : "modal stack"} ${className ?? ""}`.trim()}
      />
    </Dialog.Portal>
  );
}

export const ConfirmModal = {
  Root: AlertDialog.Root,
  Trigger: AlertDialog.Trigger,
  Title: AlertDialog.Title,
  Description: AlertDialog.Description,
  Cancel: AlertDialog.Cancel,
};

export function ConfirmContent({ className, ...props }: ComponentProps<typeof AlertDialog.Content>) {
  return (
    <AlertDialog.Portal>
      <AlertDialog.Overlay className="veil" />
      <AlertDialog.Content
        {...props}
        data-slot="alert-dialog-content"
        data-lenis-prevent
        className={`modal stack ${className ?? ""}`.trim()}
      />
    </AlertDialog.Portal>
  );
}
