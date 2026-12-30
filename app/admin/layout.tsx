import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import "@/styles/global.css";
import "@/styles/controls.css";
import "./staff.css";
import "@/styles/wave.css";
import { motionVariables } from "@/lib/motion";
import { brand } from "@/content/site";
import { ui } from "@/components/admin/content";

export const metadata: Metadata = {
  title: { default: ui.workspace, template: `%s | ${brand}` },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" style={motionVariables as CSSProperties}>
      <body className="staff">{children}</body>
    </html>
  );
}
