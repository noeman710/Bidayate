import type { ReactNode } from "react";
import type { SummarySection } from "@/lib/summary";

/** One card of answers, grouped in form order, one answer per line. */
export function Summary({
  title,
  action,
  rows,
  index,
}: {
  title: string;
  action?: ReactNode;
  rows: SummarySection["rows"];
  index?: number;
}) {
  return (
    <section className="summary" data-slot="summary">
      <div className="summary-head">
        <h3>
          {index !== undefined && (
            <span className="summary-index" aria-hidden="true">
              {index}
            </span>
          )}
          {title}
        </h3>
        {action}
      </div>
      <dl>
        {rows.map((row) => (
          <div key={row.key} data-row={row.key}>
            <dt>{row.label}</dt>
            <dd>
              <bdi dir={row.dir}>{row.value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
