import type { SitemapSection } from "@/lib/sitemap";
import { SitemapLink } from "./SitemapLink";

export function SitemapGroup({ group }: { group: SitemapSection }) {
  const heading = `sitemap-${group.id}`;
  return (
    <section className="sitemap-group" aria-labelledby={heading} data-group={group.id}>
      <h2 id={heading}>{group.heading}</h2>
      <ul>
        {group.items.map((item) => (
          <li key={item.id}>
            <SitemapLink href={item.href} label={item.label} />
          </li>
        ))}
      </ul>
    </section>
  );
}
