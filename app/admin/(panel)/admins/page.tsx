import { Admins } from "@/components/admin/screens/Admins";
import { backend } from "@/lib/backend";
import type { Query } from "@/lib/query";
import { areas } from "@/messages/staff";
import { requireStaff } from "../../auth";

export const metadata = { title: areas.admins };

export default async function AdminsPage({ searchParams }: { searchParams: Query }) {
  await requireStaff(true);
  const { notice, new: adding } = await searchParams;
  return (
    <Admins
      people={await backend.staff.list()}
      notice={notice}
      adding={Boolean(adding)}
      canRestore={Boolean(backend.reset)}
    />
  );
}
