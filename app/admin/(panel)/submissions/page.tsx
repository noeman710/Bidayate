import { Page } from "@/components/admin/Page";
import { RequestTable } from "@/components/admin/screens/Requests";
import { requestRow } from "@/lib/admin/data";
import { backend } from "@/lib/backend";
import type { Query } from "@/lib/query";
import { areas } from "@/messages/staff";
import { requireStaff } from "../../auth";

export const metadata = { title: areas.inbox };

export default async function Requests({ searchParams }: { searchParams: Query }) {
  await requireStaff();
  return (
    <Page area="inbox" notice={(await searchParams).notice}>
      <RequestTable rows={(await backend.submissions.list()).map(requestRow)} />
    </Page>
  );
}
