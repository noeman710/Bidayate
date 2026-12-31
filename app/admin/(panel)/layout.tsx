import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Shell } from "@/components/admin/Shell";
import { sidebarCookie } from "@/content/staff";
import { alerts } from "@/lib/admin/data";
import { backend } from "@/lib/backend";
import { requireStaff } from "../auth";

/** Every signed-in screen. Pages still call `requireStaff()` themselves: a layout does not run again on each visit. */
export default async function PanelLayout({ children }: { children: ReactNode }) {
  const { role, email } = await requireStaff();
  // Not awaited: the frame shows at once, and the numbers in it follow.
  const requests = backend.submissions.list();
  const unread = requests.then((all) => all.filter((request) => request.unread).length);
  const waiting = Promise.all([requests, backend.posts.all(), role === "super" ? backend.staff.list() : []]).then(
    (records) => alerts(...records),
  );
  const menuOpen = (await cookies()).get(sidebarCookie)?.value !== "false";
  return (
    <Shell menuOpen={menuOpen} person={{ role, email }} unread={unread} alerts={waiting}>
      {children}
    </Shell>
  );
}
