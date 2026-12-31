import {
  CircleHelp,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Newspaper,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { paths, staffAreas, type StaffArea } from "@/content/staff";
import type { Role } from "@/lib/backend/types";

/** Shared by the side menu, the bottom bar of phones and the jump box. */
export const icons: Record<StaffArea, LucideIcon> = {
  overview: LayoutDashboard,
  inbox: Inbox,
  blog: Newspaper,
  questions: CircleHelp,
  checklists: ListChecks,
  settings: Settings,
  admins: Users,
};

export type Person = { role: Role; email: string };

export const allowed = (role: Role) => staffAreas.filter(({ superOnly }) => !superOnly || role === "super");

/** Overview is the parent address of every screen, so it only matches exactly. */
export const isCurrent = (id: StaffArea, path: string) =>
  id === "overview" ? path === paths.overview : path.startsWith(paths[id]);
