import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import ts from "typescript";

const roots = ["app", "components", "lib", "content", "messages"];
const raw = new Set([
  "input",
  "select",
  "option",
  "textarea",
  "button",
  "details",
  "summary",
  "progress",
  "meter",
  "a",
  "Link",
]);
const widgets = new Set([
  "button",
  "checkbox",
  "radio",
  "switch",
  "combobox",
  "listbox",
  "option",
  "tab",
  "slider",
  "menuitem",
]);

/** Reviewed integrations outside components/ui. See docs/credits.md. */
const allowed: Record<string, string[]> = {
  "components/layout/Header.tsx": ["Link"],
  "components/admin/screens/Photos.tsx": ["file"],
  "components/layout/Breadcrumb.tsx": ["Link"],
  "components/layout/LanguageSwitcher.tsx": ["Link"],
  "components/sections/hero/HomeHero.tsx": ["Link"],
};

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.posix.join(dir, entry.name);
    return entry.isDirectory() ? files(full) : /\.(tsx|jsx|ts)$/.test(full) ? [full] : [];
  });
}

function scan(file: string, source: string) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const flag = (node: ts.Node, what: string) =>
    found.push(`${file}:${tree.getLineAndCharacterOfPosition(node.getStart()).line + 1} ${what}`);
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText();
      const attrs = new Map(
        node.attributes.properties.filter(ts.isJsxAttribute).map((a) => [a.name.getText(), a.initializer]),
      );
      const literal = (name: string) => {
        const v = attrs.get(name);
        return v && ts.isStringLiteral(v) ? v.text : "";
      };
      if (tag === "select" || tag === "option") flag(node, `<${tag}> opens a native picker`);
      if (
        ["radio", "checkbox", "date", "range", "color", "file"].includes(literal("type")) &&
        !allowed[file]?.includes(literal("type"))
      )
        flag(node, `native ${literal("type")} input`);
      if (!file.startsWith("components/ui/")) {
        // The staff area links with next/link inside shadcn buttons.
        const staffLink = tag === "Link" && /^(components|app)\/admin\//.test(file);
        if (raw.has(tag) && !staffLink && !allowed[file]?.includes(tag)) flag(node, `raw <${tag}>`);
        if (/^[a-z]/.test(tag)) {
          if (widgets.has(literal("role"))) flag(node, `raw role=${literal("role")}`);
          if (attrs.has("onClick") || attrs.has("contentEditable")) flag(node, `interactive <${tag}>`);
        }
      }
      if (attrs.has("dangerouslySetInnerHTML")) flag(node, "unreviewed HTML");
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

/** Copied from shadcn/ui, which builds on the same Radix parts. */
const vendored = (file: string) => file.startsWith("components/shadcn/");

test("controls are rendered only through shared adapters", () => {
  assert.deepEqual(
    roots
      .flatMap(files)
      .filter((file) => !vendored(file))
      .flatMap((file) => scan(file, fs.readFileSync(file, "utf8"))),
    [],
  );
});

test("the scan catches raw controls", () => {
  const found = scan(
    "app/x.tsx",
    `const x = <><input type="checkbox" /><select /><button /><div role="button" onClick={go} /></>`,
  );
  assert.equal(found.length, 7);
});
