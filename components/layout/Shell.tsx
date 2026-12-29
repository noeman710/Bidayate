"use client";

import { useEffect } from "react";
import { href, recovery, type Locale } from "@/content/routes";
import { pageTitle as title } from "@/content/registry";
import { forgetDestination } from "../ui/Actions";
import { footerGroups, legalLinks, officeLinks } from "@/content/site";
import { text } from "@/messages/site";
import { Button } from "../ui/Button";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { PageHero } from "../sections/PageHero";
import { Logo } from "./Header";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PageContainer } from "./Grid";
import { Icon } from "../ui/Icon";

const contactIcons = { contactOffice: "email", hours: "clock", directions: "location" } as const;

export function Footer({ l, page, year }: { l: Locale; page: number; year: number }) {
  const compact = page >= 28 || !page;
  useEffect(() => forgetDestination(page), [page]);
  function link(id: number) {
    return (
      <AnimatedTextLink key={id} href={href(l, id)} aria-current={page === id ? "page" : undefined}>
        {id === 2 ? text(l, "all") : title(l, id)}
      </AnimatedTextLink>
    );
  }
  return (
    <PageContainer as="footer" className={`foot${compact ? " compact" : ""}`}>
      <div className="foot-grid">
        <div className="signature">
          <Logo l={l} />
          {!compact && <p>{text(l, "signature")}</p>}
          <p className="foot-address">{text(l, "address")}</p>
          {!compact && (
            <ul className="foot-contact" aria-label={text(l, "visit")}>
              {officeLinks.map(key => (
                <li key={key}>
                  <AnimatedTextLink href={href(l, 27) + (key === "contactOffice" ? "" : `#${key}`)} leading={<Icon name={contactIcons[key]} size={18} />}>
                    {text(l, key)}
                  </AnimatedTextLink>
                </li>
              ))}
            </ul>
          )}
        </div>
        {compact ? <div className="foot-contact">{link(27)}</div> : (
          <div className="foot-columns">
            {footerGroups.map(({ heading, links }) => (
              <div key={heading}>
                <h3>{typeof heading === "number" ? title(l, heading) : text(l, heading)}</h3>
                <ul>{links.map(id => <li key={id}>{link(id)}</li>)}</ul>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="foot-utility">
        <small><bdi>© {year} Bidayate</bdi></small>
        <div>{legalLinks.map(link)}<LanguageSwitcher l={l} place="footer" /></div>
      </div>
    </PageContainer>
  );
}

export function Missing({ l }: { l: Locale }) {
  return (
    <PageHero l={l} id={32} variant="functional" heading={title(l, 32)} lead={text(l, "missing")}>
      <div className="actions" data-closing="recovery">
        {recovery.map(id => <Button key={id} variant={id === 1 ? "primary" : "text"} href={href(l, id)}>{title(l, id)}</Button>)}
      </div>
    </PageHero>
  );
}
