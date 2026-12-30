import { areas, roles, ui, type Query } from "@/components/admin/content";
import { Confirm } from "@/components/admin/Dialogs";
import { InviteForm } from "@/components/admin/StaffForms";
import { Records } from "@/components/admin/Records";
import { Workspace } from "@/components/admin/Workspace";
import { backend } from "@/lib/backend";
import { invite, remove, restore } from "../actions";
import { requireStaff } from "../auth";

export const metadata = { title: areas.admins };

export default async function Admins({ searchParams }: { searchParams: Query }) {
  const { role } = await requireStaff(true);
  const people = await backend.staff.list();
  const supers = people.filter((person) => !person.pending && person.role === "super");
  const invitation = <InviteForm action={invite} />;
  return (
    <Workspace role={role} area="admins" notice={(await searchParams).notice} action={invitation}>
      <Records
        labels={[ui.email, ui.role, ui.status, ui.action]}
        rows={people.map((person) => ({
          id: person.id,
          cells: [
            person.email,
            roles[person.role],
            person.pending ? ui.invited : ui.active,
            supers.length === 1 && supers[0].id === person.id ? (
              ui.last
            ) : (
              <Confirm
                key="remove"
                label={ui.remove}
                subject={person.email}
                description={ui.removeCopy}
                action={remove.bind(null, person.id)}
              />
            ),
          ],
        }))}
      />
      <div>
        <Confirm label={ui.restore} description={ui.restoreCopy} action={restore} />
      </div>
    </Workspace>
  );
}
