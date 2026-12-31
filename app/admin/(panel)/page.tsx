import { CreateMenu } from "@/components/admin/CreateMenu";
import { Page } from "@/components/admin/Page";
import { Overview } from "@/components/admin/screens/Overview";
import { alerts, overview } from "@/lib/admin/data";
import { backend } from "@/lib/backend";
import type { Query } from "@/lib/query";
import { areas } from "@/messages/staff";
import { requireStaff } from "../auth";

export const metadata = { title: areas.overview };

export default async function OverviewPage({ searchParams }: { searchParams: Query }) {
  const { role } = await requireStaff();
  const [requests, posts, people] = await Promise.all([
    backend.submissions.list(),
    backend.posts.all(),
    role === "super" ? backend.staff.list() : [],
  ]);
  return (
    <Page area="overview" notice={(await searchParams).notice} action={<CreateMenu role={role} />}>
      <Overview data={overview(requests, posts)} tasks={alerts(requests, posts, people)} />
    </Page>
  );
}
