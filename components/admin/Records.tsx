import { officeTimeZone } from "@/content/site";
import type { ReactNode } from "react";
import { ui } from "./content";

export function Records({ labels, rows }: { labels: string[]; rows: { id: string; cells: ReactNode[] }[] }) {
  if (!rows.length)
    return (
      <div className="staff-empty">
        <h2>{ui.noRecords}</h2>
      </div>
    );
  return (
    <table className="staff-records">
      <thead>
        <tr>
          {labels.map((label) => (
            <th key={label} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ id, cells }) => (
          <tr key={id}>
            {cells.map((cell, i) => (
              <td key={labels[i]}>
                <span aria-hidden="true" className="staff-caption">
                  {labels[i]}
                </span>
                <div>{cell}</div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const zone = officeTimeZone;
const localDay = new Intl.DateTimeFormat("sv-SE", { timeZone: zone });
const localDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: zone,
});
const localTime = new Intl.DateTimeFormat("en-GB", { timeStyle: "short", timeZone: zone });
export const day = (created: string) => localDay.format(new Date(created));

export function Timestamp({ created, time = false }: { created: string; time?: boolean }) {
  const date = new Date(created);
  return (
    <time dateTime={created}>
      {localDate.format(date)}
      {time && ` ${localTime.format(date)}`}
    </time>
  );
}
