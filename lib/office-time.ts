import { officeTimeZone } from "@/content/site";

/** Dates in the staff area, always in the office's time zone. */
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: officeTimeZone });
const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: officeTimeZone,
});
const time = new Intl.DateTimeFormat("en-GB", { timeStyle: "short", timeZone: officeTimeZone });

/** `2026-12-31`, the format of the date filter. */
export const officeDay = (iso: string) => day.format(new Date(iso));
export const officeDate = (iso: string) => date.format(new Date(iso));
export const officeTime = (iso: string) => time.format(new Date(iso));
