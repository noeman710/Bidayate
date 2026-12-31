import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import "@/styles/admin.css";
import "@/styles/wave.css";
import { motionVariables } from "@/lib/motion";
import { brand } from "@/content/site";
import { ui } from "@/messages/staff";

export const metadata: Metadata = {
  title: { default: ui.workspace, template: `%s | ${brand}` },
  robots: { index: false, follow: false },
};
/** Lets the bottom bar reach the edge of phones without a home button. */
export const viewport: Viewport = { viewportFit: "cover" };
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" style={motionVariables as CSSProperties}>
      <body>{children}</body>
    </html>
  );
}
