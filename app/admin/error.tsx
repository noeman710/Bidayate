"use client";

import { Blank } from "@/components/admin/Blank";
import { Button } from "@/components/shadcn/button";
import { ui } from "@/messages/staff";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Blank title={ui.error}>
      <Button onClick={reset}>{ui.retry}</Button>
    </Blank>
  );
}
