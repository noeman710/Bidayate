import Image from "next/image";
import type { ReactNode } from "react";
import { cardLead, cardPhoto } from "@/content/pages";
import { photoFocus, photoSrc } from "@/content/photos";
import { categoryByRoute, isHidden, pageTitle } from "@/content/registry";
import { href, translate, type Locale } from "@/content/routes";
import { service } from "@/content/services";
import { text } from "@/messages/site";
import { ResponsiveGrid, SectionWrapper } from "../../layout/Grid";
import { TileLink } from "../../ui/Actions";
import { AnimatedTextLink } from "../../ui/AnimatedTextLink";
import { ArticleLink } from "../../ui/ArticleLink";
import { Icon } from "../../ui/Icon";
import { ArticleImage } from "../blog/ArticleImage";
import { DestinationList } from "../destinations/DestinationList";
import { Photo } from "../PageHero";

export function SectionHead({ id, heading, lead, children }: { id: string; heading: string; lead?: string; children?: ReactNode }) {
  return (
    <ResponsiveGrid className="inner-head">
      <h2 id={id}>{heading}</h2>
      {(lead || children) && <div className="inner-head-side">{lead && <p>{lead}</p>}{children}</div>}
    </ResponsiveGrid>
  );
}

export type Tile = { href: string; image: string; name: string; detail?: string; alt?: string };

export function tileFor(l: Locale, id: number): Tile {
  const category = categoryByRoute(id), lead = cardLead[id];
  const detail = category ? translate(l, category.description) : lead ? text(l, lead) : id >= 6 && id <= 16 ? service(l, id).lead : undefined;
  return { href: href(l, id), image: cardPhoto(id), name: pageTitle(l, id), detail };
}

/** Photo tiles that each open one page. */
export function Tiles({ l, items, tall = false }: { l: Locale; items: Tile[]; tall?: boolean }) {
  return (
    <ul className="tiles" data-count={items.length} data-tall={tall || undefined}>
      {items.map(item => (
        <li key={item.href}>
          <TileLink l={l} href={item.href} className="tile">
            <span className="tile-media"><Image src={photoSrc(item.image)} alt={item.alt ?? ""} fill sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 640px" style={{ objectPosition: photoFocus(item.image) }} /></span>
            <span className="tile-copy">
              <span className="tile-name" role="heading" aria-level={3}>{item.name}</span>
              {item.detail && <span className="tile-detail">{item.detail}</span>}
            </span>
            <span className="tile-arrow" aria-hidden="true"><Icon name="arrow" /></span>
          </TileLink>
        </li>
      ))}
    </ul>
  );
}

export function TileSection({ l, heading, items, id = "tiles-title", tall }: { l: Locale; heading: string; items: Tile[]; id?: string; tall?: boolean }) {
  if (!items.length) return null;
  return (
    <SectionWrapper className="tile-section" aria-labelledby={id}>
      <SectionHead id={id} heading={heading} />
      <Tiles l={l} items={items} tall={tall} />
    </SectionWrapper>
  );
}

export const Related = ({ l, ids }: { l: Locale; ids: readonly number[] }) =>
  <TileSection l={l} id="related-title" heading={text(l, "related")} items={[...new Set(ids)].filter(id => !isHidden(id)).map(id => tileFor(l, id))} />;

/** The Home directory applied to other pages. */
export function IndexSection({ l, heading, lead, ids, destination }: { l: Locale; heading: string; lead?: string; ids: readonly number[]; destination?: string }) {
  const items = ids.map(id => ({
    id: String(id), name: pageTitle(l, id), image: photoSrc(cardPhoto(id)), focus: photoFocus(cardPhoto(id)), href: href(l, id),
    carry: destination && `${id}:${destination}`,
  }));
  return (
    <SectionWrapper className="destinations index-section" aria-labelledby="index-title">
      <ResponsiveGrid className="destinations-head">
        <h2 id="index-title">{heading}</h2>
        {lead && <p>{lead}</p>}
      </ResponsiveGrid>
      <DestinationList l={l} items={items} />
    </SectionWrapper>
  );
}

/** What the service covers beside what to prepare. */
export function HelpSection({ l, help, note, prep, children }: { l: Locale; help: string; note?: string; prep: string[]; children?: ReactNode }) {
  const digits = new Intl.NumberFormat(l, { minimumIntegerDigits: 2, numberingSystem: "latn" });
  return (
    <SectionWrapper layout="grid" className="help-section" aria-labelledby="help-title">
      <div className="help-copy">
        <h2 id="help-title">{text(l, "helpWith")}</h2>
        <p className="help-lead">{help}</p>
        {note && <p className="help-note"><Icon name="info" />{note}</p>}
      </div>
      <div className="prep">
        <h2>{text(l, "prepare")}</h2>
        <ol>
          {prep.map((item, i) => <li key={item}><span className="prep-number" aria-hidden="true">{digits.format(i + 1)}</span><p>{item}</p></li>)}
        </ol>
        {children}
      </div>
    </SectionWrapper>
  );
}

/** A wide photograph with one invitation over it. */
export function Spotlight({ heading, lead, image, children }: { heading: string; lead: string; image: string; children: ReactNode }) {
  return (
    <SectionWrapper className="spotlight" aria-labelledby="spotlight-title">
      <Photo name={image} wide />
      <div className="spotlight-card">
        <h2 id="spotlight-title">{heading}</h2>
        <p>{lead}</p>
        {children}
      </div>
    </SectionWrapper>
  );
}

/** A short invitation on a tinted panel. */
export function Invite({ heading, lead, children }: { heading: string; lead: string; children: ReactNode }) {
  return (
    <SectionWrapper layout="grid" className="invite" aria-labelledby="invite-title">
      <div className="copy"><h2 id="invite-title">{heading}</h2><p>{lead}</p></div>
      <div className="invite-actions">{children}</div>
    </SectionWrapper>
  );
}

export function Chips({ items }: { items: { href: string; name: string }[] }) {
  return <ul className="chips">{items.map(item => <li key={item.href}><AnimatedTextLink className="chip" href={item.href}>{item.name}</AnimatedTextLink></li>)}</ul>;
}

export function ContactSection({ l, children }: { l: Locale; children: ReactNode }) {
  return (
    <SectionWrapper layout="grid" className="contact-section" aria-labelledby="contact-title">
      <div className="contact-office" data-theme="dark">
        <span className="badge-icon"><Icon name="location" size={28} /></span>
        <div className="copy">
          <p>{text(l, "contactOfficeTitle")}</p>
          <h2 id="contact-title">{text(l, "address")}</h2>
          <p id="contact-status">{text(l, "contactHelp")}</p>
          {children}
        </div>
      </div>
      <ul className="contact-cards">
        <li>
          <span className="badge-icon"><Icon name="document" size={26} /></span>
          <div><h3>{text(l, "contactNeedTitle")}</h3><p>{text(l, "contactHelp")}</p></div>
        </li>
      </ul>
    </SectionWrapper>
  );
}

/** Article results in the style of the Home preview. */
export function ArticleGrid({ items }: { items: (Tile & { date?: string; dateLabel?: string })[] }) {
  return (
    <ResponsiveGrid as="ul" className="article-grid">
      {items.map(item => (
        <li key={item.href}>
          <ArticleLink href={item.href} className="featured-link">
            <ArticleImage cover={item.image} alt={item.alt ?? ""} sizes="(max-width: 767px) 100vw, (max-width: 2000px) 50vw, 960px" />
            <h3>{item.name}</h3>
            {item.detail && <p>{item.detail}</p>}
            {item.date && <time dateTime={item.date}>{item.dateLabel}</time>}
          </ArticleLink>
        </li>
      ))}
    </ResponsiveGrid>
  );
}
