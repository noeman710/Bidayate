import { CountryDirectory } from "./CountryDirectory";
import { directoryFor, worldwideDirectory } from "@/content/destinations";
import { routeId, href, type Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { ResponsiveGrid, SectionWrapper } from "../../layout/Grid";
import { Button } from "../../ui/Button";
import { DestinationList } from "./DestinationList";

/** `index` is the variant shown on the destinations page itself: the globe beside every country. */
export function DestinationsSection({ l, index = false }: { l: Locale; index?: boolean }) {
  return (
    <SectionWrapper className={`destinations${index ? " explorer" : ""}`} aria-labelledby="destinations-title">
      <ResponsiveGrid className="destinations-head">
        <h2 id="destinations-title">{text(l, index ? "chooseDestination" : "destinationsTitle")}</h2>
        <p>{text(l, "destinationsWorldwide")}</p>
      </ResponsiveGrid>
      {index ? (
        <CountryDirectory l={l} items={worldwideDirectory(l)} />
      ) : (
        <DestinationList l={l} items={directoryFor(l)} />
      )}
      {!index && (
        <Button href={href(l, routeId.destinations)} size="large" showArrow className="destinations-all">
          {text(l, "allDestinations")}
        </Button>
      )}
    </SectionWrapper>
  );
}
