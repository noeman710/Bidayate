"use client";

import Image from "next/image";
import { useEffect } from "react";
import { href, type Locale } from "@/content/routes";
import { pageTitle as title } from "@/content/registry";
import { forgetDestination } from "../ui/Actions";
import { footerGroups, legalLinks, officeLinks } from "@/content/site";
import { glideTo, jumpTo } from "@/lib/scroll";
import { media, seconds } from "@/lib/motion";
import { text } from "@/messages/site";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { IconButton } from "../ui/Button";
import { Logo } from "./Header";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PageContainer } from "./Grid";
import { Icon } from "../ui/Icon";

const contactIcons = { contactOffice: "email", hours: "clock", directions: "location" } as const;

const places = ["france", "spain", "united-arab-emirates"];

function toTop() {
  document.getElementById("main")?.focus({ preventScroll: true });
  if (window.matchMedia(media.reduced).matches) jumpTo(0);
  else glideTo(0, seconds("processGlide"), () => {});
}

export function Footer({ l, page, year }: { l: Locale; page: number; year: number }) {
  const compact = !page || [28, 29, 32].includes(page);
  useEffect(() => forgetDestination(page), [page]);
  function link(id: number) {
    return (
      <AnimatedTextLink key={id} href={href(l, id)} aria-current={page === id ? "page" : undefined}>
        {id === 2 ? text(l, "all") : title(l, id)}
      </AnimatedTextLink>
    );
  }
  const [lead, ...rest] = text(l, "hero").split("\n");
  return (
    <PageContainer as="footer" className={`foot${compact ? " compact" : ""}`} data-theme="dark">
      {compact ? (
        <div className="foot-grid">
          <div className="signature">
            <Logo l={l} light />
            <p className="foot-address">{text(l, "address")}</p>
          </div>
          <div className="foot-contact">{link(27)}</div>
        </div>
      ) : (
        <div className="foot-grid">
          <div className="foot-main">
            <div className="foot-top">
              <div className="signature">
                <Logo l={l} light />
                <p className="foot-statement">{lead} <span>{rest.join(" ")}</span></p>
                <p>{text(l, "signature")}</p>
              </div>
              <div className="foot-places" aria-hidden="true">
                {places.map(name => <span key={name}><Image src={`/photos/destinations/${name}.jpg`} alt="" fill sizes="160px" /></span>)}
              </div>
            </div>
            <div className="foot-columns">
              {footerGroups.map(({ heading, links }) => (
                <div key={heading}>
                  <h3>{typeof heading === "number" ? title(l, heading) : text(l, heading)}</h3>
                  <ul>{links.map(id => <li key={id}>{link(id)}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
          <div className="foot-card" data-theme="light">
            <div className="foot-where">
              <h3>{text(l, "visit")}</h3>
              <p className="foot-address">{text(l, "address")}</p>
            </div>
            <ul className="foot-contact" aria-label={text(l, "visit")}>
              {officeLinks.map(key => (
                <li key={key}>
                  <AnimatedTextLink href={href(l, 27) + (key === "contactOffice" ? "" : `#${key}`)} leading={<Icon name={contactIcons[key]} size={18} />}>
                    {text(l, key)}
                  </AnimatedTextLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <div className="foot-utility">
        <small><bdi>© {year} Bidayate</bdi></small>
        <div>{legalLinks.map(link)}<LanguageSwitcher l={l} place="footer" /><IconButton icon="upward" label={text(l, "backToTop")} onClick={toTop} /></div>
      </div>
    </PageContainer>
  );
}
