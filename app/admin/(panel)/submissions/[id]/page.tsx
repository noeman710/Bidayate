import { notFound } from "next/navigation";
import { Page } from "@/components/admin/Page";
import { RequestDetail } from "@/components/admin/screens/Requests";
import { paths } from "@/content/staff";
import { requestRow } from "@/lib/admin/data";
import { backend } from "@/lib/backend";
import { officeDate, officeTime } from "@/lib/office-time";
import { summarize } from "@/lib/summary";
import { areas, ui } from "@/messages/staff";
import { requireStaff } from "../../../auth";

export const metadata = { title: areas.inbox };

export default async function Request({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const submission = await backend.submissions.get((await params).id);
  if (!submission) notFound();
  const { created, fields } = submission;
  return (
    <Page
      area="inbox"
      title={fields.name}
      lead={`${ui.received} ${officeDate(created)}, ${officeTime(created)}`}
      back={{ href: paths.inbox, label: ui.backInbox }}
    >
      <RequestDetail row={requestRow(submission)} sections={summarize("en", fields, true)} />
    </Page>
  );
}
