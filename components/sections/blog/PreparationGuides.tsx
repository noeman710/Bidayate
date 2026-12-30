import { cardPhoto, guidePanels } from "@/content/pages";
import { isHidden, pageTitle } from "@/content/registry";
import { checklist, listIds } from "@/content/lists";
import { routeId, href, slugOf, type Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { Tiles } from "../inner/Sections";

const visible = listIds.filter((id) => !isHidden(id));

/** The preparation lists that already exist, most relevant first. They stand in until articles are published. */
export function PreparationGuides({
  l,
  first = [],
  limit = guidePanels,
}: {
  l: Locale;
  first?: readonly number[];
  limit?: number;
}) {
  const ids = [...new Set([...first.filter((id) => visible.includes(id)), ...visible])].slice(0, limit);
  return (
    <Tiles
      l={l}
      items={ids.map((id) => ({
        href: href(l, routeId.checklist, slugOf(id)),
        name: pageTitle(l, id),
        image: cardPhoto(id),
        detail: `${text(l, "listsTitle")}: ${Object.values(checklist(l, id).roles)
          .map((role) => role.label)
          .join(" / ")}`,
      }))}
    />
  );
}
