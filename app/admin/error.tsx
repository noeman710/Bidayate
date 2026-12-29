"use client";

import { Button } from "@/components/ui/Button";
import { ui } from "@/components/admin/content";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="staff-empty">
      <h1>{ui.error}</h1>
      <Button onClick={reset}>{ui.retry}</Button>
    </main>
  );
}
