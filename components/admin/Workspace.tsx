import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/actions";
import type { Staff } from "@/lib/backend/types";
import { AnimatedTextLink } from "@/components/ui/AnimatedTextLink";
import { Notice } from "@/components/ui/Notice";
import { areas, leads, messages, paths, roles, ui, type Notice as NoticeKey } from "./content";
import { SidebarSheet, Submit } from "./Dialogs";

export function Brand() {
  return (
    <Link href={paths.home} className="logo" aria-label={ui.site}>
      <Image src="/bidayate.svg" width={674} height={256} alt="" unoptimized />
    </Link>
  );
}

export function Feedback({ notice }: { notice?: string | string[] }) {
  if (typeof notice !== "string" || !Object.hasOwn(messages, notice)) return null;
  const error = ["denied", "expired", "inactive", "invalid", "duplicate", "protected", "missing"].includes(notice);
  return <Notice tone={error ? "error" : "success"}>{messages[notice as NoticeKey]}</Notice>;
}

type Area = keyof typeof areas;
type Props = { role: Staff["role"]; area: Area };

function Sidebar({ role, area }: Props) {
  const links = (Object.keys(areas) as Area[]).filter((key) => key !== "admins" || role === "super");
  return (
    <div className="staff-sidebar">
      <Brand />
      <nav aria-label={ui.workspace}>
        <ul>
          {links.map((key) => (
            <li key={key}>
              <AnimatedTextLink variant="row" href={paths[key]} aria-current={key === area ? "page" : undefined}>
                {areas[key]}
              </AnimatedTextLink>
            </li>
          ))}
        </ul>
      </nav>
      <footer>
        <p>{ui.demo}</p>
        <strong>{roles[role]}</strong>
        <form action={signOut}>
          <Submit secondary>{ui.signOut}</Submit>
        </form>
      </footer>
    </div>
  );
}

export function Workspace({
  role,
  area,
  title,
  action,
  notice,
  children,
}: Props & {
  title?: string;
  action?: ReactNode;
  notice?: string | string[];
  children: ReactNode;
}) {
  const sidebar = <Sidebar role={role} area={area} />;
  return (
    <div className="staff-workspace">
      <aside>{sidebar}</aside>
      <main className="stack">
        <header className="row">
          <div className="staff-heading">
            <SidebarSheet>{sidebar}</SidebarSheet>
            <h1 dir="auto">{title || areas[area]}</h1>
            {!title && <p>{leads[area]}</p>}
          </div>
          {action}
        </header>
        <Feedback notice={notice} />
        {children}
      </main>
    </div>
  );
}
