import type { ReactNode } from "react";

/** A full page with one message, for errors and missing records. */
export const Blank = ({ title, children }: { title: string; children?: ReactNode }) => (
  <main className="grid min-h-dvh place-content-center justify-items-center gap-6 bg-muted p-6 text-center">
    <h1 className="max-w-xl text-3xl font-medium text-balance">{title}</h1>
    {children}
  </main>
);
