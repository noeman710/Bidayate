import type { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "@/components/shadcn/card";
import { Skeleton } from "@/components/shadcn/skeleton";
import { articleSteps, overviewLimit, pageSizes, paths, type StaffArea } from "@/content/staff";
import { common, ui } from "@/messages/staff";
import { cn } from "cn";
import { CardRow, CardSlot } from "./CardRow";
import { Page } from "./Page";

/** The shape of each screen while its data loads, used by the `loading.tsx` files of app/admin/(panel). */

const many = (count: number, draw: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => draw(i));
const Line = ({ className }: { className?: string }) => <Skeleton className={cn("h-4 rounded-full", className)} />;
const Pill = ({ className }: { className?: string }) => (
  <Skeleton className={cn("h-11 w-36 rounded-full", className)} />
);
const Field = () => (
  <div className="flex flex-col gap-3">
    <Line className="w-28" />
    <Skeleton className="h-11 rounded-xl" />
  </div>
);

/** The real title with grey shapes below it. */
function Waiting({
  area,
  action = false,
  children,
  ...page
}: {
  area: StaffArea;
  action?: boolean;
  title?: string;
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <Page area={area} action={action && <Pill />} {...page}>
      <span role="status" className="sr-only">
        {common.loading}
      </span>
      <div aria-hidden data-loading className="contents">
        {children}
      </div>
    </Page>
  );
}

const Block = ({ className, children }: { className?: string; children: ReactNode }) => (
  <Card className={className}>
    <CardHeader>
      <Line className="h-5 w-40" />
    </CardHeader>
    <CardContent className="flex flex-col gap-4">{children}</CardContent>
  </Card>
);
/** A round icon with two lines of text. */
const Entry = () => (
  <div className="flex items-center gap-3">
    <Skeleton className="size-9 shrink-0 rounded-full" />
    <div className="flex flex-1 flex-col gap-2">
      <Line className="w-3/5" />
      <Line className="h-3 w-2/5" />
    </div>
  </div>
);

export const OverviewSkeleton = () => (
  <Waiting area="overview" action>
    <div className="@container/main flex flex-col gap-4">
      <CardRow>
        {many(4, (i) => (
          <CardSlot key={i}>
            <Card>
              <CardContent className="flex flex-col gap-5">
                <Line className="w-28" />
                <div className="flex items-end justify-between">
                  <Skeleton className="h-10 w-14 rounded-xl" />
                  <Skeleton className="h-10 w-24 rounded-xl" />
                </div>
                <Line className="w-36" />
              </CardContent>
            </Card>
          </CardSlot>
        ))}
      </CardRow>
      <Block>
        <div className="grid gap-2 @3xl/main:grid-cols-2">
          {many(overviewLimit, (i) => (
            <div key={i} className="rounded-xl bg-background p-3">
              <Entry />
            </div>
          ))}
        </div>
      </Block>
      <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Block>
          <Skeleton className="h-72 rounded-xl" />
        </Block>
        <Block>
          <Skeleton className="mx-auto size-48 rounded-full" />
          <Line />
          <Line className="w-2/3" />
        </Block>
      </div>
    </div>
  </Waiting>
);

export const TableSkeleton = ({
  area,
  action,
  rows = pageSizes[0],
}: {
  area: StaffArea;
  action?: boolean;
  rows?: number;
}) => (
  <Waiting area={area} action={action}>
    <div className="flex flex-wrap gap-2">
      <Pill className="w-full sm:w-72" />
      <Pill />
      <Pill className="max-sm:hidden" />
    </div>
    <div className="flex flex-col gap-3">
      <Skeleton className="h-11 rounded-xl" />
      {many(rows, (i) => (
        <div key={i} className="flex items-center gap-6 py-2">
          <div className="flex-1">
            <Entry />
          </div>
          <Line className="w-40 max-md:hidden" />
          <Line className="w-24 max-lg:hidden" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  </Waiting>
);

export const CardsSkeleton = ({ area, columns = false }: { area: StaffArea; columns?: boolean }) => (
  <Waiting area={area} action>
    <div className={cn("grid gap-2", columns && "gap-4 md:grid-cols-2")}>
      {many(overviewLimit, (i) =>
        columns ? (
          <Block key={i}>
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </Block>
        ) : (
          <div key={i} className="flex flex-col gap-3 rounded-xl bg-card p-5">
            <Line className="w-2/5" />
            <Line className="h-3 w-4/5" />
          </div>
        ),
      )}
    </div>
  </Waiting>
);

export const RequestSkeleton = () => (
  <Waiting area="inbox" title={ui.request} back={{ href: paths.inbox, label: ui.backInbox }}>
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-4">
        {many(3, (i) => (
          <Block key={i}>
            <div className="grid gap-5 sm:grid-cols-2">
              {many(4, (j) => (
                <Line key={j} className="w-4/5" />
              ))}
            </div>
          </Block>
        ))}
      </div>
      <Block className="max-lg:order-first">
        <Field />
        <Pill className="w-full" />
        <Pill className="w-full" />
      </Block>
    </div>
  </Waiting>
);

export const EditorSkeleton = ({ title }: { title: string }) => (
  <Waiting area="blog" title={title} back={{ href: paths.blog, label: ui.backBlog }}>
    <div className="flex max-w-5xl flex-col gap-6">
      <div className="flex justify-between gap-4">
        {articleSteps.map(({ id }) => (
          <div key={id} className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-full" />
            <Line className="w-16 max-lg:hidden" />
          </div>
        ))}
      </div>
      <Block>
        <Field />
        <Field />
        <Field />
      </Block>
    </div>
  </Waiting>
);

export const SettingsSkeleton = () => (
  <Waiting area="settings">
    <div className="grid items-start gap-4 xl:grid-cols-2">
      {many(3, (i) => (
        <Block key={i}>
          <Field />
          <Field />
        </Block>
      ))}
    </div>
  </Waiting>
);
