import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { accessAction } from "@/app/admin/actions";
import { currentStaff, recoveryName, staffAreaOpen } from "@/app/admin/auth";
import { Button } from "@/components/shadcn/button";
import { paths } from "@/content/staff";
import { backend } from "@/lib/backend";
import type { Query } from "@/lib/query";
import { access, accessScene, roles, ui } from "@/messages/staff";
import { AccessForm } from "./AccessForm";
import { AccessMap } from "./AccessMap";
import { Blank } from "./Blank";
import { Feedback, Message } from "./Page";
import { PasswordForm } from "./PasswordForm";

/** The frame of every page before signing in: the form beside a map of routes from the office. */
export function AccessFrame({ mode, children }: { mode: keyof typeof access; children: ReactNode }) {
  const copy = access[mode];
  return (
    <main className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <section className="access-scene flex flex-col justify-center gap-10 overflow-hidden rounded-2xl max-lg:mx-3 max-lg:mt-3 lg:sticky lg:top-3 lg:m-3 lg:h-[calc(100dvh-1.5rem)] lg:py-10">
        <AccessMap />
        <div className="flex max-w-xl flex-col gap-3 px-10 max-lg:hidden xl:px-14">
          <h2 className="text-4xl font-medium text-balance xl:text-5xl">{accessScene.title}</h2>
          <p className="text-lg">{accessScene.lead}</p>
        </div>
      </section>
      <div className="flex flex-col px-6 py-8 sm:px-10 lg:py-10">
        <Link href={paths.home} aria-label={ui.site} className="w-fit">
          <Image src="/bidayate.svg" width={674} height={256} alt="" className="h-auto w-32" unoptimized priority />
        </Link>
        <div className="m-auto flex w-full max-w-sm flex-col gap-8 py-10">
          <header className="flex flex-col gap-2">
            <h1 className="text-4xl font-medium text-balance">{copy.title}</h1>
            <p className="text-muted-foreground">{copy.description}</p>
          </header>
          {children}
          {mode !== "login" && (
            <Button variant="link" className="h-auto self-center p-0" asChild>
              <Link href={copy.link}>{copy.linkText}</Link>
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}

/** Sign-in, recovery and reset. */
export async function Access({ mode, searchParams }: { mode: "login" | "forgot" | "reset"; searchParams: Query }) {
  if (!(await staffAreaOpen())) return <Blank title={ui.unavailable} />;
  if (mode !== "reset" && (await currentStaff())) redirect(paths.overview);
  const { notice, ready } = await searchParams;
  const showLink = mode === "forgot" && ready === "1" && (await cookies()).has(recoveryName);
  const { button, pending } = access[mode];
  const action = accessAction.bind(null, mode);
  return (
    <AccessFrame mode={mode}>
      <Feedback notice={notice} />
      {mode === "reset" ? (
        <PasswordForm button={button} busy={pending} action={action} />
      ) : showLink ? (
        <>
          <Message>{ui.resetLink}</Message>
          <Button size="lg" asChild>
            <Link href={paths.reset}>{ui.startReset}</Link>
          </Button>
        </>
      ) : (
        <AccessForm
          action={action}
          button={button}
          busy={pending}
          withPassword={mode === "login"}
          demo={
            backend.simulatedAccess
              ? (await backend.staff.list())
                  .filter((person) => !person.pending)
                  .slice(0, 2)
                  .map(({ email, role }) => ({ email, name: roles[role] }))
              : []
          }
        />
      )}
    </AccessFrame>
  );
}
