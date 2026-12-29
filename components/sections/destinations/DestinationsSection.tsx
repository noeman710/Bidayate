import { directoryFor } from "@/content/destinations";
import { href, type Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { ResponsiveGrid, SectionWrapper } from "../../layout/Grid";
import { Button } from "../../ui/Button";
import { DestinationList } from "./DestinationList";

export function DestinationsSection({ l }: { l: Locale }) {
  const items = directoryFor(l);
  if (!items.length) return null;
  return (
    <SectionWrapper className="destinations" aria-labelledby="destinations-title">
      <ResponsiveGrid className="destinations-head">
        <h2 id="destinations-title">{text(l, "destinationsTitle")}</h2>
        <p>{text(l, "destinationsWorldwide")}</p>
      </ResponsiveGrid>
      <DestinationList l={l} items={items} />
      <Button href={href(l, 17)} size="large" showArrow className="destinations-all">{text(l, "allDestinations")}</Button>
    </SectionWrapper>
  );
}
