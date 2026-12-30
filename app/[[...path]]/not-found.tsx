"use client";
import { usePathname } from "next/navigation";
import { split } from "@/content/routes";
import { NotFoundView } from "@/components/templates/NotFoundView";
export default function NotFound() {
  const { locale } = split(usePathname().split("/").filter(Boolean));
  return <NotFoundView l={locale} />;
}
