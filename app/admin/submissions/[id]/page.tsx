import { AnimatedTextLink } from "@/components/ui/AnimatedTextLink";
import { notFound } from "next/navigation";
import { areas, paths, ui } from "@/components/admin/content";
import { Submit } from "@/components/admin/Dialogs";
import { Timestamp } from "@/components/admin/Records";
import { Workspace } from "@/components/admin/Workspace";
import { Icon } from "@/components/ui/Icon";
import { backend } from "@/lib/backend";
import { Summary } from "@/components/ui/Summary";
import { summarize } from "@/lib/summary";
import { mark } from "../../actions";
import { requireStaff } from "../../auth";

export const metadata = { title: areas.inbox };

export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { role } = await requireStaff();
  const { id } = await params;
  const submission = (await backend.submissions.list()).find((item) => item.id === id);
  if (!submission) notFound();
  const { created, fields, unread } = submission;
  return (
    <Workspace
      area="inbox"
      role={role}
      title={fields.name}
      action={
        <AnimatedTextLink variant="emphasis" href={paths.inbox} leading={<Icon name="back" />}>
          {ui.back}
        </AnimatedTextLink>
      }
    >
      <div className="actions">
        <p>
          {ui.received} <Timestamp created={created} time />
        </p>
        <strong role="status">{unread ? ui.unread : ui.read}</strong>
        <form action={mark.bind(null, id, !unread)}>
          <Submit secondary>{unread ? ui.markRead : ui.markUnread}</Submit>
        </form>
      </div>
      <div className="summary-list staff-summary">
        {summarize("en", fields, true).map(({ step, title, rows }, i) => (
          <Summary key={step} title={title} rows={rows} index={i + 1} />
        ))}
      </div>
    </Workspace>
  );
}
