"use client";
import { AccordionItem, AccordionRoot } from "../ui/Surfaces";
import { SearchField } from "../ui/Field";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "../ui/Button";
import { Select } from "../ui/Select";
import Form from "next/form";
import { useRouter } from "next/navigation";
import { routeId, href, title, type Locale } from "@/content/routes";
import { text, questions } from "@/messages/site";
import { formText } from "@/messages/forms";
import { Icon } from "../ui/Icon";

export type Query = Record<string, string | undefined>;
type Options = Record<string, string>;

export function Filters({
  l,
  id,
  options,
  roles,
  query,
  slug,
  count,
}: {
  l: Locale;
  id: number;
  options: Options;
  roles?: Options;
  query: Query;
  slug?: string;
  count: number;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const applied = { q: query.q ?? "", topic: slug ?? query.topic ?? "", role: query.role ?? "" };
  const signature = JSON.stringify(applied);
  const [draft, setDraft] = useState({ signature, values: applied });
  // Back, Reset or a new result set replaces local edits with the applied query.
  if (draft.signature !== signature) setDraft({ signature, values: applied });
  const values = draft.values;
  const edit = (name: string, value: string) => setDraft({ signature, values: { ...values, [name]: value } });

  function apply(next: typeof applied) {
    const params = new URLSearchParams();
    if (id !== routeId.checklists) params.set("q", next.q);
    if (!slug) params.set("topic", next.topic);
    if (roles) params.set("role", next.role);
    const url = slug ? href(l, next.topic ? 21 : 20, next.topic) : href(l, id);
    const search = slug && !next.q ? "" : `?${params}`;
    start(() => router.push(url + search, { scroll: false }));
  }
  function select(name: "topic" | "role", label: string, items: Options) {
    return (
      <Select
        l={l}
        name={name}
        label={label}
        options={items}
        value={values[name]}
        empty={formText(l, name === "role" ? "allRoles" : id === routeId.checklists ? "allPurposes" : "allTopics")}
        submit
        onChange={(value) => {
          edit(name, value);
          apply({ ...values, [name]: value });
        }}
      />
    );
  }
  return (
    <Form className="filters" action={href(l, id, slug)} scroll={false} aria-busy={pending || undefined}>
      {id !== routeId.checklists && (
        <SearchField
          label={formText(l, id === routeId.faq ? "faqSearchLabel" : "blogSearchLabel")}
          placeholder={formText(l, id === routeId.faq ? "faqSearch" : "blogSearch")}
          clearLabel={text(l, "clearSearch")}
          name="q"
          value={values.q}
          onValueChange={(v) => edit("q", v)}
        />
      )}
      {select("topic", id === routeId.checklists ? text(l, "purpose") : title(l, routeId.blogTopic), options)}
      {roles && select("role", text(l, "role"), roles)}
      <div className="actions">
        <Button type="submit">
          <Icon name="search" />
          {text(l, "search")}
        </Button>
        <Button
          variant="text"
          href={href(l, id, slug)}
          scroll={false}
          onClick={() => setDraft({ signature, values: applied })}
        >
          {text(l, "reset")}
        </Button>
      </div>
      <p className="sr-only" role="status" data-results>
        {count ? text(l, "results").replace("{count}", new Intl.NumberFormat(l).format(count)) : text(l, "empty")}
      </p>
    </Form>
  );
}

export function Answers({
  l,
  query,
  keys,
  embedded = false,
}: {
  l: Locale;
  query: Query;
  keys: string[];
  embedded?: boolean;
}) {
  const [value, set] = useState(query.answer ?? "");
  const [touched, touch] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const linked = embedded ? "" : (query.answer ?? "");
  useEffect(() => {
    if (!linked) return;
    const item = root.current?.querySelector("[data-state=open]");
    if (item && item.getBoundingClientRect().bottom > innerHeight) item.scrollIntoView({ block: "nearest" });
  }, [linked]);
  return (
    <AccordionRoot
      ref={root}
      className="faq"
      type="single"
      collapsible
      value={value}
      data-touched={touched || undefined}
      onValueChange={(key) => {
        set(key);
        touch(true);
        if (embedded) return;
        const url = new URL(location.href);
        if (key) url.searchParams.set("answer", key);
        else url.searchParams.delete("answer");
        history.replaceState(null, "", url);
      }}
    >
      {questions
        .filter(([key]) => keys.includes(key))
        .map(([key, q, a]) => (
          <AccordionItem key={key} value={key} title={text(l, q)} plus glyph={24}>
            <p>{text(l, a)}</p>
          </AccordionItem>
        ))}
    </AccordionRoot>
  );
}
