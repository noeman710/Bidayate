import { locales } from "@/content/routes";
import type { Localized, Translated } from "./types";

/** A text for lists: in English when there is one, otherwise in the language it was written in. */
export const say = (value: Localized) => value.en || Object.values(value).find((text) => text.trim()) || "";

/**
 * Whether an entry can be saved: at least one language is written, and none is half written.
 * Languages waiting for a translation do not count.
 */
export const isWritten = ({ pending = [] }: Translated, values: Localized[]) => {
  const filled = locales
    .filter((l) => !pending.includes(l))
    .map((l) => values.filter((value) => value[l].trim()).length)
    .filter(Boolean);
  return filled.length > 0 && filled.every((count) => count === values.length);
};
