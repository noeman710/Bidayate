import type { ReactNode } from "react";
import Image from "next/image";
import { routeId, type Locale } from "@/content/routes";
import { categoryByRoute, pageTitle } from "@/content/registry";
import { heroPhoto } from "@/content/pages";
import { photoFocus, photoSrc } from "@/content/photos";
import { Breadcrumb } from "../layout/Breadcrumb";
import { ResponsiveGrid } from "../layout/Grid";

export function Photo({
  name,
  alt = "",
  wide = false,
  priority = false,
  eager = false,
}: {
  name: string;
  alt?: string;
  wide?: boolean;
  priority?: boolean;
  eager?: boolean;
}) {
  return (
    <div className={`photo photo-${name}`}>
      <Image
        src={photoSrc(name)}
        fill
        sizes={wide ? "(max-width: 2000px) 96vw, 1920px" : "(max-width: 1023px) 96vw, (max-width: 2000px) 50vw, 960px"}
        preload={priority}
        loading={eager && !priority ? "eager" : undefined}
        alt={alt}
        style={{ objectPosition: photoFocus(name) }}
      />
    </div>
  );
}

type Hero = {
  l: Locale;
  id: number;
  heading: string;
  lead?: string;
  children?: ReactNode;
  media?: string;
  alt?: string;
  /** Shown in place of the photograph. */
  visual?: ReactNode;
  topic?: string;
  /** Shorter name for the breadcrumb. */
  crumb?: string;
};

/** The one introduction shared by every inner page. */
export function PageHero({ l, id, heading, lead, children, media, visual, alt, topic, crumb }: Hero) {
  return (
    <div className="page-hero">
      <Breadcrumb
        l={l}
        id={id}
        current={crumb ?? (categoryByRoute(id) || id === routeId.destinations ? pageTitle(l, id) : heading)}
        topic={topic}
      />
      <ResponsiveGrid className="hero-layout">
        <div className="hero-copy">
          <h1>{heading}</h1>
          {lead && <p>{lead}</p>}
          {children}
        </div>
        <div className="hero-media">{visual ?? <Photo name={media ?? heroPhoto(id)} priority alt={alt} />}</div>
      </ResponsiveGrid>
    </div>
  );
}
