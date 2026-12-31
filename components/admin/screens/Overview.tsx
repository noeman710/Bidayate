"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { ChartLine, ChartPie, Inbox, Layers, TrendingDown, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ComposedChart, Label, Line, Pie, PieChart, XAxis, YAxis } from "recharts";
import { Button } from "@/components/shadcn/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/shadcn/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/shadcn/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { chartRanges, paths, requestSteps, type RequestStep, type StaffArea } from "@/content/staff";
import type { Activity, Overview as Data } from "@/lib/admin/types";
import { fill, panel, stepLabels } from "@/messages/staff";
import { cn } from "cn";
import { ActivityLine } from "../Alerts";
import { CardRow, CardSlot } from "../CardRow";
import { Nothing } from "../Nothing";
import { stepOf, useSteps } from "./Requests";
import { Tasks } from "./Tasks";

const copy = panel.overview;
/** The same colours as the step badges in Requests.tsx. */
const stepColors: Record<RequestStep, string> = {
  new: "var(--orange)",
  read: "var(--sky)",
  contacted: "var(--blue)",
  progress: "var(--yellow)",
  done: "var(--green)",
};

/** Adds up every `size` values. */
const sums = (values: number[], size: number) =>
  Array.from({ length: Math.floor(values.length / size) }, (_, i) =>
    values.slice(i * size, (i + 1) * size).reduce((all, value) => all + value, 0),
  );

export function Overview({ data, tasks }: { data: Data; tasks: Activity[] }) {
  const month = data.days.slice(-30).map((day) => day.count);
  return (
    <div className="@container/main flex flex-col gap-4">
      <CardRow>
        <Stat area="inbox" label={copy.unread} value={data.unread} lead={copy.unreadLead}>
          <Spark values={data.unreadTrend} color="var(--orange)" />
        </Stat>
        <Stat
          area="inbox"
          label={copy.recent}
          value={data.recent}
          lead={fill(copy.recentLead, { count: data.previous })}
          badge={<Trend now={data.recent} before={data.previous} />}
        >
          <Spark values={sums(month, 3)} color="var(--blue)" />
        </Stat>
        <Stat area="inbox" label={copy.countries} value={data.countries} lead={copy.countriesLead}>
          <Spark values={data.countriesTrend} color="var(--green)" />
        </Stat>
        <Stat
          area="blog"
          label={copy.published}
          value={data.published}
          lead={fill(copy.publishedLead, { count: data.articles - data.published })}
        >
          <Ring share={data.articles ? data.published / data.articles : 0} />
        </Stat>
      </CardRow>
      <Tasks items={tasks} />
      <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Requests days={data.days} />
        <Steps requests={data.requests} />
      </div>
      <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-2">
        <ByService rows={data.byService} />
        <Latest items={data.activity} />
      </div>
    </div>
  );
}

function Stat({
  area,
  label,
  value,
  lead,
  badge,
  children,
}: {
  area: StaffArea;
  label: string;
  value: number;
  lead: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <CardSlot>
      <Link href={paths[area]} className="group block h-full rounded-2xl">
        <Card className="h-full gap-3 transition-colors group-hover:bg-accent">
          <CardHeader>
            <CardDescription>{label}</CardDescription>
            {badge && <CardAction>{badge}</CardAction>}
          </CardHeader>
          <CardContent className="flex items-end justify-between gap-4">
            <span className="text-4xl font-medium tracking-tight">{value}</span>
            {children}
          </CardContent>
          <CardContent className="text-sm text-muted-foreground">{lead}</CardContent>
        </Card>
      </Link>
    </CardSlot>
  );
}

/** Up or down compared with the period before. */
function Trend({ now, before }: { now: number; before: number }) {
  if (!before || now === before) return null;
  const up = now > before,
    change = `${up ? "+" : "−"}${Math.abs(Math.round((now / before - 1) * 100))}%`;
  const Glyph = up ? TrendingUp : TrendingDown;
  return (
    <span
      className={cn(
        "flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium",
        up ? "bg-green-soft text-green-ink" : "bg-red-soft text-red-ink",
      )}
    >
      <Glyph aria-hidden className="size-3.5" />
      <span aria-hidden>{change}</span>
      <span className="sr-only">{fill(copy.trend, { change })}</span>
    </span>
  );
}

const Fade = ({ id, color }: { id: string; color: string }) => (
  <defs>
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={color} stopOpacity={0.35} />
      <stop offset="100%" stopColor={color} stopOpacity={0} />
    </linearGradient>
  </defs>
);

/** A small line without axes. The number beside it says what matters. */
function Spark({ values, color }: { values: number[]; color: string }) {
  const id = useId();
  return (
    <div aria-hidden className="pointer-events-none h-12 w-28 shrink-0">
      <ChartContainer config={{}} className="aspect-auto size-full">
        <AreaChart
          data={values.map((count) => ({ count }))}
          margin={{ top: 4, right: 2, bottom: 2, left: 2 }}
          accessibilityLayer={false}
        >
          <Fade id={id} color={color} />
          <Area
            dataKey="count"
            type="monotone"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}

function Ring({ share }: { share: number }) {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-12 shrink-0 -rotate-90" fill="none" strokeWidth={6}>
      <circle cx={24} cy={24} r={20} className="stroke-green-soft" />
      <circle
        cx={24}
        cy={24}
        r={20}
        pathLength={1}
        strokeDasharray={`${share} 1`}
        strokeLinecap={share ? "round" : "butt"}
        className="stroke-green"
      />
    </svg>
  );
}

function Requests({ days }: Pick<Data, "days">) {
  const id = useId();
  const [range, setRange] = useState<(typeof chartRanges)[number]>(chartRanges[0]);
  const [asTable, setAsTable] = useState(false);
  // Long periods are counted in groups of days, ending today.
  const size = Math.floor(range.days / range.group) * range.group;
  const current = days.slice(-size),
    before = days.slice(-range.days - size, -range.days);
  const earlier = sums(
    before.map((day) => day.count),
    range.group,
  );
  const points = sums(
    current.map((day) => day.count),
    range.group,
  ).map((count, i) => ({ label: current[i * range.group].label, current: count, before: earlier[i] }));
  const name = (label: string) => (range.group > 1 ? fill(copy.from, { date: label }) : label);
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <CardTitle>{copy.chart}</CardTitle>
          <CardDescription>{copy.chartLead[range.days]}</CardDescription>
        </div>
        <CardAction className="flex flex-wrap items-center gap-2">
          <Button variant="link" size="sm" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
            {copy.table}
          </Button>
          <Tabs
            value={String(range.days)}
            onValueChange={(value) => setRange(chartRanges.find(({ days }) => String(days) === value)!)}
          >
            <TabsList aria-label={copy.range} className="bg-background">
              {chartRanges.map(({ days }) => (
                <TabsTrigger key={days} value={String(days)}>
                  {copy.ranges[days]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {points.every((point) => !point.current && !point.before) ? (
          <Nothing small icons={[ChartLine]} title={copy.noChart} lead={copy.noChartLead} />
        ) : asTable ? (
          <div className="max-h-72 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{copy.period}</TableHead>
                  <TableHead>{copy.current}</TableHead>
                  <TableHead>{copy.before}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {points.map((point) => (
                  <TableRow key={point.label}>
                    <TableCell>{name(point.label)}</TableCell>
                    <TableCell>{point.current}</TableCell>
                    <TableCell>{point.before}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span aria-hidden className="h-0 w-5 border-t-2 border-chart" />
                {copy.current}
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden className="h-0 w-5 border-t-2 border-dashed border-input" />
                {copy.before}
              </li>
            </ul>
            <ChartContainer
              config={{
                current: { label: copy.current, color: "var(--chart)" },
                before: { label: copy.before, color: "var(--input)" },
              }}
              className="aspect-auto h-72 w-full"
            >
              <ComposedChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} accessibilityLayer>
                <Fade id={id} color="var(--color-current)" />
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  minTickGap={40}
                  tickFormatter={(label: string) => label.replace(/ \d{4}$/, "")}
                />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
                <ChartTooltip
                  cursor={{ stroke: "var(--chart)", strokeOpacity: 0.35 }}
                  content={<ChartTooltipContent labelFormatter={(label) => name(String(label))} />}
                />
                <Line
                  dataKey="before"
                  type="monotone"
                  stroke="var(--color-before)"
                  strokeWidth={2}
                  strokeDasharray="5 6"
                  dot={false}
                />
                <Area
                  dataKey="current"
                  type="monotone"
                  stroke="var(--color-current)"
                  strokeWidth={3}
                  fill={`url(#${id})`}
                  activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
                />
              </ComposedChart>
            </ChartContainer>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function Steps({ requests }: Pick<Data, "requests">) {
  const [steps] = useSteps();
  const rows = requestSteps.map((step) => ({
    step,
    name: stepLabels[step],
    count: requests.filter((row) => stepOf(steps, row) === step).length,
    fill: stepColors[step],
  }));
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.steps}</CardTitle>
        <CardDescription>{copy.stepsLead}</CardDescription>
      </CardHeader>
      <CardContent className="my-auto flex flex-col gap-6">
        {requests.length ? (
          <>
            <ChartContainer config={{}} className="mx-auto aspect-square h-48">
              <PieChart accessibilityLayer={false}>
                <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
                <Pie
                  data={rows.filter((row) => row.count)}
                  dataKey="count"
                  nameKey="name"
                  innerRadius="72%"
                  outerRadius="100%"
                  startAngle={90}
                  endAngle={-270}
                  cornerRadius={6}
                  paddingAngle={2}
                  stroke="none"
                >
                  <Label
                    content={({ viewBox }) =>
                      viewBox && "cx" in viewBox ? (
                        <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                          <tspan x={viewBox.cx} className="fill-foreground text-3xl font-medium">
                            {requests.length}
                          </tspan>
                          <tspan x={viewBox.cx} dy="1.7em" className="fill-muted-foreground text-sm">
                            {copy.total}
                          </tspan>
                        </text>
                      ) : null
                    }
                  />
                </Pie>
              </PieChart>
            </ChartContainer>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {rows.map(({ step, name, count, fill }) => (
                <li key={step} className="flex items-center gap-2">
                  <span aria-hidden className="size-2.5 rounded-full" style={{ background: fill }} />
                  {name}
                  <span className="ml-auto font-medium">{count}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Nothing small icons={[ChartPie]} title={copy.noRequests} lead={copy.noStepsLead} />
        )}
      </CardContent>
    </Card>
  );
}

function ByService({ rows }: { rows: Data["byService"] }) {
  const most = Math.max(1, ...rows.map((row) => row.count));
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.byService}</CardTitle>
        <CardDescription>{copy.byServiceLead}</CardDescription>
      </CardHeader>
      <CardContent>
        {!rows.length && <Nothing small icons={[Layers]} title={copy.noRequests} lead={copy.noServicesLead} />}
        <ul className="flex flex-col gap-5">
          {rows.map(({ name, count }) => (
            <li key={name} className="flex flex-col gap-2">
              <span className="flex justify-between gap-4 text-sm">
                <span>{name}</span>
                <span className="font-medium">{count}</span>
              </span>
              <span aria-hidden className="h-2.5 overflow-hidden rounded-full bg-accent">
                <span
                  className="block h-full rounded-full bg-linear-to-r from-sky to-chart"
                  style={{ width: `${(count / most) * 100}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function Latest({ items }: { items: Activity[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.activity}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-2">
        {items.length ? (
          <ul className="-mx-3 flex flex-col self-stretch">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-accent"
                >
                  <ActivityLine item={item} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Nothing small icons={[Inbox]} title={copy.noActivity} lead={copy.noActivityLead} />
        )}
        {items.length > 0 && (
          <Button variant="link" className="h-auto p-0" asChild>
            <Link href={paths.inbox}>{copy.all}</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
