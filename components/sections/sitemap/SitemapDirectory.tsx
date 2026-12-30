import type { SitemapSection } from "@/lib/sitemap";
import { ResponsiveGrid } from "../../layout/Grid";
import { SitemapGroup } from "./SitemapGroup";

const columns = [0, 1, 2] as const;

export function SitemapDirectory({ label, groups }: { label: string; groups: SitemapSection[] }) {
  return (
    <ResponsiveGrid as="nav" className="sitemap-directory" aria-label={label}>
      {columns.map((column) => (
        <div key={column} className="sitemap-column">
          {groups
            .filter((group) => group.column === column)
            .map((group) => (
              <SitemapGroup key={group.id} group={group} />
            ))}
        </div>
      ))}
    </ResponsiveGrid>
  );
}
