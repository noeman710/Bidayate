import Link from "next/link";
import { AccessFrame } from "@/components/admin/Access";
import { Blank } from "@/components/admin/Blank";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { Button } from "@/components/shadcn/button";
import { paths } from "@/content/staff";
import { backend } from "@/lib/backend";
import { access, password, ui } from "@/messages/staff";
import { staffAreaOpen } from "../../../auth";

export const metadata = { title: access.invitation.title };

/** Where an invited person chooses a password. The real link must carry a one-time token, not the account's id. */
export default async function Invitation({ params }: { params: Promise<{ id: string }> }) {
  if (!(await staffAreaOpen())) return <Blank title={ui.unavailable} />;
  const { id } = await params;
  const person = (await backend.staff.list()).find((entry) => entry.pending && entry.id === id);
  if (!person)
    return (
      <Blank title={password.expired}>
        <p className="text-muted-foreground">{password.expiredLead}</p>
        <Button asChild>
          <Link href={paths.login}>{password.toLogin}</Link>
        </Button>
      </Blank>
    );
  const { button, pending } = access.invitation;
  return (
    <AccessFrame mode="invitation">
      <PasswordForm email={person.email} button={button} busy={pending} />
    </AccessFrame>
  );
}
