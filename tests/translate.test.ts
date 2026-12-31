import assert from "node:assert/strict";
import test, { afterEach, beforeEach } from "node:test";
import { translateArticle } from "../lib/backend/translate-article";
import type { Post } from "../lib/backend/types";
import { translateLines, translationReady } from "../lib/translate";

const real = { fetch: globalThis.fetch, key: process.env.DEEPL_API_KEY };
type Call = { url: string; authorization: string; text: string[]; target_lang: string; source_lang: string };
let calls: Call[] = [];
/** Stands in for DeepL: marks each line with its language, or answers with the given status codes first. */
function answer(...statuses: number[]) {
  calls = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    calls.push({ url, authorization: (init.headers as Record<string, string>).Authorization, ...body });
    const status = statuses.shift() ?? 200;
    return status === 200
      ? Response.json({ translations: body.text.map((line: string) => ({ text: `${body.target_lang}:${line}` })) })
      : Response.json({ message: "no" }, { status });
  }) as typeof fetch;
}
beforeEach(() => {
  process.env.DEEPL_API_KEY = "test:fx";
  answer();
});
afterEach(() => {
  globalThis.fetch = real.fetch;
  if (real.key === undefined) delete process.env.DEEPL_API_KEY;
  else process.env.DEEPL_API_KEY = real.key;
});

test("translation keeps every line break, empty text and link", async () => {
  const [body, empty, sources] = await translateLines(
    ["Heading\nText\n\nSecond\nMore", "", "Embassy\nhttps://example.com/a"],
    "en",
    "fr",
  );
  assert.equal(body, "FR:Heading\nFR:Text\n\nFR:Second\nFR:More");
  assert.equal(empty, "");
  assert.equal(sources, "FR:Embassy\nhttps://example.com/a");
  assert.equal(calls[0].url, "https://api-free.deepl.com/v2/translate");
  assert.equal(calls[0].authorization, "DeepL-Auth-Key test:fx");
  assert.equal(calls[0].source_lang, "EN");
  process.env.DEEPL_API_KEY = "paid";
  await translateLines(["Hola"], "es", "en");
  assert.equal(calls[1].url, "https://api.deepl.com/v2/translate");
  assert.equal(calls[1].target_lang, "EN-US");
  process.env.DEEPL_API_KEY = "";
  assert.equal(translationReady(), false);
});

test("long articles are sent in parts and put back in order", async () => {
  const body = Array.from({ length: 120 }, (_, i) => `Line ${i}`).join("\n");
  const [result] = await translateLines([body], "en", "ar");
  assert.equal(calls.length, 3);
  assert.equal(result, body.replace(/^/gm, "AR:"));
});

test("a busy service is tried again, a refused key is not", async () => {
  answer(429);
  assert.deepEqual(await translateLines(["Hi"], "en", "es"), ["ES:Hi"]);
  assert.equal(calls.length, 2);
  answer(403);
  await assert.rejects(translateLines(["Hi"], "en", "es"), /403/);
  assert.equal(calls.length, 1);
});

test("an article gets its other languages, and a failure changes nothing", async () => {
  const source = {
    id: "a", locale: "ar", slug: "one", title: "T", topic: "visas", cover: "family", alt: "", body: "H\nP", sources: "",
    service: 6, seoTitle: "S", description: "D", published: true, publishedAt: "2026-01-01",
  } as Post; // prettier-ignore
  const stored = new Map<string, Post>([
    ["a", source],
    ["old-fr", { ...source, id: "old-fr", locale: "fr", title: "Ancien", translatedFrom: "ar" }],
  ]);
  const posts = {
    get: async (id: string) => stored.get(id),
    all: async () => [...stored.values()],
    save: async (post: Post) => (stored.set(post.id, post), "saved" as const),
  };
  answer(403);
  await assert.rejects(translateArticle(posts, "a"));
  assert.equal(stored.size, 2);
  assert.equal(stored.get("old-fr")!.title, "Ancien");
  answer();
  await translateArticle(posts, "a");
  const all = [...stored.values()];
  assert.deepEqual(all.map((post) => post.locale).sort(), ["ar", "en", "es", "fr"]);
  assert.equal(stored.get("old-fr")!.title, "FR:T");
  const english = all.find((post) => post.locale === "en")!;
  assert.equal(english.body, "EN-US:H\nEN-US:P");
  assert.deepEqual([english.slug, english.translatedFrom, english.published], ["one", "ar", true]);
  assert.equal(stored.get("a"), source);
});
