import Image from "next/image";
import { dialEntries, serviceIndex } from "@/content/dial";
import { routeId, href, type Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { SectionWrapper } from "../layout/Grid";
import { Consult, TileLink } from "../ui/Actions";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Icon } from "../ui/Icon";

/** `own` is the version on the Services page, which needs no link to itself. An open index of services: large names, with each photograph set at a different point of the grid. */
export function HomeServices({ l, own = false }: { l: Locale; own?: boolean }) {
  const unsure = dialEntries.find((entry) => entry.serviceCategory === "unsure");
  return (
    <SectionWrapper className="home-services" aria-labelledby="home-services-title">
      <div className="home-services-head">
        <h2 id="home-services-title">{text(l, "dialLabel")}</h2>
        {!own && (
          <AnimatedTextLink className="jump" variant="emphasis" href={href(l, routeId.services)}>
            {text(l, "menuAllServices")}
          </AnimatedTextLink>
        )}
      </div>
      <ul className="service-index">
        {serviceIndex(l).map((item) => (
          <li key={item.id}>
            <TileLink
              l={l}
              href={item.href}
              intent={item.intent}
              className="service-row"
              data-service={item.id}
              aria-labelledby={`service-${item.id}`}
              aria-describedby={`service-${item.id}-text`}
            >
              <h3 id={`service-${item.id}`}>{item.title}</h3>
              <span className="service-row-number" aria-hidden="true">
                {item.number}
              </span>
              <span className="service-row-photo">
                <Image
                  src={item.image.src}
                  alt=""
                  fill
                  sizes="(max-width: 767px) 70vw, (max-width: 1023px) 36vw, 26vw"
                  style={{ objectPosition: item.image.focus }}
                />
              </span>
              <span className="service-row-text" id={`service-${item.id}-text`}>
                {item.description}
              </span>
              <span className="service-row-arrow" aria-hidden="true">
                <Icon name="arrow" size={28} />
              </span>
            </TileLink>
          </li>
        ))}
      </ul>
      {unsure && (
        <div className="service-help">
          <div>
            <h3>{text(l, unsure.translationKey)}</h3>
            <p>{text(l, unsure.descriptionKey)}</p>
          </div>
          <Consult l={l} intent={unsure.intent} showArrow />
        </div>
      )}
    </SectionWrapper>
  );
}
