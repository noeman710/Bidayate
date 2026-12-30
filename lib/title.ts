import type { Locale } from "@/content/routes";

/** Capitalizes every word, as the CSS title rule does. For places CSS cannot reach, such as the browser tab. */
export const titleCase = (l: Locale, value: string) =>
  value.replace(/(?<![\p{L}\p{M}\p{N}’'.])\p{Ll}/gu, (letter) => letter.toLocaleUpperCase(l));
