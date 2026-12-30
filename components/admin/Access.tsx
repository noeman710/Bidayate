import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { AnimatedTextLink } from "@/components/ui/AnimatedTextLink";
import { Notice } from "@/components/ui/Notice";
import { AccessForm } from "./StaffForms";
import { accessAction } from "@/app/admin/actions";
import { currentStaff, staffAreaOpen, recoveryName } from "@/app/admin/auth";
import { backend } from "@/lib/backend";
import { access, paths, roles, ui, type Query } from "./content";
import { Submit } from "./Dialogs";
import { Brand, Feedback } from "./Workspace";

export async function Access({ mode, searchParams }: { mode: keyof typeof access; searchParams: Query }) {
  if (!(await staffAreaOpen()))
    return (
      <main className="staff-empty">
        <h1>{ui.unavailable}</h1>
      </main>
    );
  if (mode !== "reset" && (await currentStaff())) redirect(paths.inbox);
  const { notice, ready } = await searchParams;
  const showLink = mode === "forgot" && ready === "1" && (await cookies()).has(recoveryName);
  const copy = access[mode];
  return (
    <main className="staff-access">
      <section className="stack">
        <Brand />
        <header className="stack">
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </header>
        <Feedback notice={notice} />
        {showLink ? (
          <>
            <Notice>{ui.resetLink}</Notice>
            <Button href={paths.reset}>{ui.startReset}</Button>
          </>
        ) : (
          <AccessForm
            action={accessAction.bind(null, mode)}
            accounts={
              mode === "reset"
                ? undefined
                : Object.fromEntries(
                    (await backend.staff.list())
                      .filter((person) => !person.pending)
                      .map((person) => [person.id, `${roles[person.role]} (${person.email})`]),
                  )
            }
          >
            <Submit busy={copy.pending}>{copy.button}</Submit>
          </AccessForm>
        )}
        <AnimatedTextLink variant="emphasis" href={copy.link}>
          {copy.linkText}
        </AnimatedTextLink>
      </section>
    </main>
  );
}
