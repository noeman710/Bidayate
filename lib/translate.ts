import type { Locale } from "@/content/routes";

/**
 * Automatic translation with DeepL (https://developers.deepl.com). Server only: the key must never reach the
 * browser. To use another service, replace `request` and keep `translateLines`.
 */
const key = () => process.env.DEEPL_API_KEY?.trim() ?? "";
export const translationReady = () => Boolean(key());

/** Keys of the free plan end in ":fx" and have their own address. */
const address = () => `https://api${key().endsWith(":fx") ? "-free" : ""}.deepl.com/v2/translate`;
const sourceCodes: Record<Locale, string> = { en: "EN", ar: "AR", fr: "FR", es: "ES" };
const targetCodes: Record<Locale, string> = { ...sourceCodes, en: "EN-US" };

/** DeepL accepts 128 KiB per request. */
const batchLimits = { lines: 50, bytes: 90_000 };
const patience = { attempts: 3, wait: 800, timeout: 20_000 };

async function request(text: string[], from: Locale, to: Locale, context: string): Promise<string[]> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(address(), {
      method: "POST",
      headers: { Authorization: `DeepL-Auth-Key ${key()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text, source_lang: sourceCodes[from], target_lang: targetCodes[to], context }),
      signal: AbortSignal.timeout(patience.timeout),
      cache: "no-store",
    });
    if (response.ok) {
      const { translations } = (await response.json()) as { translations: { text: string }[] };
      if (translations.length !== text.length) throw new Error("DeepL returned an incomplete translation");
      return translations.map((item) => item.text);
    }
    // Busy or broken for a moment. Anything else (wrong key, 456: monthly limit reached) will not fix itself.
    const passing = response.status === 429 || response.status >= 500;
    if (!passing || attempt === patience.attempts)
      throw new Error(`DeepL answered ${response.status} (trace ${response.headers.get("x-trace-id") ?? "unknown"})`);
    await new Promise((done) => setTimeout(done, patience.wait * 2 ** (attempt - 1)));
  }
}

/** Nothing to translate: an empty line or a bare link. */
const keeps = (line: string) => !line.trim() || /^\s*https?:\/\/\S+\s*$/.test(line);

/**
 * Translates every line of each text separately, so line breaks stay exactly where they are: in an article
 * they separate headings, text and sections. `context` helps with short lines and is not translated.
 */
export async function translateLines(texts: string[], from: Locale, to: Locale, context = "") {
  const lines = texts.map((text) => text.split("\n"));
  const work = lines.flat().filter((line) => !keeps(line));
  const batches: string[][] = [];
  let bytes = Infinity;
  for (const line of work) {
    const size = Buffer.byteLength(line);
    if (bytes + size > batchLimits.bytes || batches.at(-1)!.length === batchLimits.lines) {
      batches.push([]);
      bytes = 0;
    }
    batches.at(-1)!.push(line);
    bytes += size;
  }
  const done: string[] = [];
  for (const batch of batches) done.push(...(await request(batch, from, to, context)));
  // A stray line break in an answer would split a section.
  let next = 0;
  return lines.map((group) =>
    group.map((line) => (keeps(line) ? line : done[next++].replace(/\s*\n\s*/g, " "))).join("\n"),
  );
}
