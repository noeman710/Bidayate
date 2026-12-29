import type { ReactNode } from "react";
import Image from "next/image";
import { type Locale } from "@/content/routes";
import { categoryByRoute, pageTitle } from "@/content/registry";
import { text } from "@/messages/site";
import { Breadcrumb } from "../layout/Breadcrumb";
import { ResponsiveGrid } from "../layout/Grid";

export function Photo({ name, alt = "", wide = false, priority = false, eager = false }: {
  name: string; alt?: string; wide?: boolean; priority?: boolean; eager?: boolean;
}) {
  return (
    <div className={`photo photo-${name}`}>
      <Image src={`/photos/${name}.jpg`} fill
        sizes={wide ? "(max-width: 1664px) 96vw, 1520px" : "(max-width: 1023px) 96vw, (max-width: 1664px) 50vw, 760px"}
        preload={priority} loading={eager && !priority ? "eager" : undefined} alt={alt} />
    </div>
  );
}

type Hero = {
  l: Locale; id: number; heading: string; lead?: string; children?: ReactNode;
  variant: "immersive" | "split" | "minimal" | "article" | "functional";
  media?: string; alt?: string; aside?: ReactNode; topic?: string; updatedAt?: string;
};

export function PageHero({ l, id, heading, lead, children, variant, media, alt, topic, updatedAt, aside }: Hero) {
  const split = variant === "split";
  return (
    <div className={`page-hero hero-${variant}${aside ? " has-aside" : ""}`}>
      <Breadcrumb l={l} id={id} current={categoryByRoute(id) || id === 17 ? pageTitle(l, id) : heading} topic={topic} />
      <ResponsiveGrid className={`hero-layout${aside ? " aside-layout" : ""}`}>
        <div className="hero-copy">
          <h1>{heading}</h1>
          {lead && <p>{lead}</p>}
          {variant === "article" && (
            <div className="byline">
              <span>{text(l, "author")}</span>
              {updatedAt && <time dateTime={updatedAt}>{text(l, "published")}{" "}
                {new Intl.DateTimeFormat(l, { dateStyle: "long", timeZone: "Africa/Casablanca" }).format(new Date(updatedAt))}
              </time>}
            </div>
          )}
          {children}
        </div>
        {media && <div className="hero-media"><Photo name={media} wide={!split} priority alt={alt} /></div>}
        {aside}
      </ResponsiveGrid>
    </div>
  );
}
