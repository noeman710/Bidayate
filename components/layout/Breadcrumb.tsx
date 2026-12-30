"use client";

import Link from "next/link";
import { Popover } from "radix-ui";
import { routeId, href, topicIds, type Locale } from "@/content/routes";
import { pageParent, pageTitle as title } from "@/content/registry";
import { text } from "@/messages/site";
import { Icon } from "../ui/Icon";
import { useOverlay } from "./Overlays";

export function Breadcrumb({ l, id, current, topic }: { l: Locale; id: number; current?: string; topic?: string }) {
  const menu = useOverlay("crumb");
  const parents: number[] = [];
  for (let n = pageParent(id); n; n = pageParent(n)) parents.unshift(n);
  const ancestor = (n: number) => (
    <Link href={href(l, n, topic)} key={n} onNavigate={() => menu.onOpenChange(false)}>
      {n === routeId.blogTopic && topic ? title(l, topicIds[topic]) : title(l, n)}
    </Link>
  );
  const separator = <Icon name="next" size={16} />;
  return (
    <nav className="crumb" aria-label={text(l, "path")}>
      <ol>
        <li>
          <Link className="crumb-home" href={href(l, routeId.home)} aria-label={title(l, routeId.home)}>
            <Icon name="home" size={18} />
          </Link>
        </li>
        {parents.length > 2 && (
          <li className="crumb-short">
            {separator}
            <Popover.Root {...menu}>
              <Popover.Trigger aria-label={text(l, "shortcuts")}>
                <Icon name="more" />
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  className="crumb-menu"
                  dir={l === "ar" ? "rtl" : "ltr"}
                  sideOffset={8}
                  collisionPadding={{ top: 88, left: 12, right: 12, bottom: 12 }}
                  aria-label={text(l, "path")}
                  data-lenis-prevent
                >
                  {parents.slice(1, -1).map(ancestor)}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </li>
        )}
        {parents.slice(1).map((n) => (
          <li key={n} className={n === parents.at(-1) ? "" : "crumb-deep"}>
            {separator}
            {ancestor(n)}
          </li>
        ))}
        <li aria-current="page">
          {separator}
          <span>{current || title(l, id)}</span>
        </li>
      </ol>
    </nav>
  );
}
