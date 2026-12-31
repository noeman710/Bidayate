import { Checklists } from "@/components/admin/screens/Checklists";
import { checklists } from "@/lib/admin/data";
import type { Query } from "@/lib/query";
import { areas } from "@/messages/staff";
import { requireStaff } from "../../auth";

export const metadata = { title: areas.checklists };

export default async function ChecklistsPage({ searchParams }: { searchParams: Query }) {
  await requireStaff();
  return <Checklists initial={checklists()} adding={Boolean((await searchParams).new)} />;
}
