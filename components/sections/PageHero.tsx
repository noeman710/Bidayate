import type { ReactNode } from "react";
import Image from "next/image";
import { type Locale } from "@/content/routes";
import { categoryByRoute, pageTitle } from "@/content/registry";
import { heroPhoto } from "@/content/pages";
import { photoFocus, photoSrc } from "@/content/photos";
import { text } from "@/messages/site";
import { Breadcrumb } from "../layout/Breadcrumb";
import { ResponsiveGrid } from "../layout/Grid";

export function Photo({ name, alt = "", wide = false, priority = false, eager = false }: {
  name: string; alt?: string; wide?: boolean; priority?: boolean; eager?: boolean;
}) {
  return (
    <div className={`photo photo-${name}`}>
      <Image src={photoSrc(name)} fill
        sizes={wide ? "(max-width: 2000px) 96vw, 1920px" : "(max-width: 1023px) 96vw, (max-width: 2000px) 50vw, 960px"}
        preload={priority} loading={eager && !priority ? "eager" : undefined} alt={alt}
        style={{ objectPosition: photoFocus(name) }} />
    </div>
  );
}

type Hero = {
  l: Locale; id: number; heading: string; lead?: string; children?: ReactNode;
  media?: string; alt?: string; topic?: string; byline?: boolean; updatedAt?: string;
};

/** The one introduction shared by every inner page. */
export function PageHero({ l, id, heading, lead, children, media, alt, topic, byline = false, updatedAt }: Hero) {
  return (
    <div className="page-hero">
      <Breadcrumb l={l} id={id} current={categoryByRoute(id) || id === 17 ? pageTitle(l, id) : heading} topic={topic} />
      <ResponsiveGrid className="hero-layout">
        <div className="hero-copy">
          <h1>{heading}</h1>
          {lead && <p>{lead}</p>}
          {byline && (
            <div className="byline">
              <span>{text(l, "author")}</span>
              {updatedAt && <time dateTime={updatedAt}>{text(l, "published")}{" "}
                {new Intl.DateTimeFormat(l, { dateStyle: "long", timeZone: "Africa/Casablanca" }).format(new Date(updatedAt))}
              </time>}
            </div>
          )}
          {children}
        </div>
        <div className="hero-media"><Photo name={media ?? heroPhoto(id)} priority alt={alt} /></div>
      </ResponsiveGrid>
    </div>
  );
}
