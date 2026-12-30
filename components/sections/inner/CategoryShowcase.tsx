"use client";

import Image from "next/image";
import { useState } from "react";
import { photoSrc } from "@/content/photos";
import { pageTitle, registry } from "@/content/registry";
import { href, translate, type Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { SectionWrapper } from "../../layout/Grid";
import { AnimatedTextLink } from "../../ui/AnimatedTextLink";
import { Button } from "../../ui/Button";
import { AccordionItem, AccordionRoot } from "../../ui/Surfaces";

const sizes = "(max-width: 1023px) 100vw, (max-width: 2000px) 50vw, 960px";

/** Service categories that open one at a time beside their photograph. */
export function CategoryShowcase({ l }: { l: Locale }) {
  const [open, setOpen] = useState<string>(registry[0].id);
  return (
    <SectionWrapper layout="grid" className="showcase" aria-labelledby="showcase-title">
      <h2 id="showcase-title">{text(l, "findSupport")}</h2>
      <AccordionRoot type="single" className="showcase-list faq" value={open} data-touched onValueChange={next => next && setOpen(next)}>
        {registry.map(category => {
          const name = translate(l, category.label);
          return (
            <AccordionItem key={category.id} value={category.id} title={name} plus glyph={24}>
              <div className="showcase-body" data-category={category.id}>
                <div className="showcase-inline"><Image src={photoSrc(category.photo)} alt="" fill sizes={sizes} /></div>
                <p>{translate(l, category.description)}</p>
                <ul className="chips">
                  {category.links.map(id => <li key={id}><AnimatedTextLink className="chip" href={href(l, id)}>{pageTitle(l, id)}</AnimatedTextLink></li>)}
                </ul>
                <Button href={href(l, category.route)} showArrow aria-label={`${text(l, "seeDetails")}: ${name}`}>{text(l, "seeDetails")}</Button>
              </div>
            </AccordionItem>
          );
        })}
      </AccordionRoot>
      <div className="showcase-media" aria-hidden="true">
        {registry.map(category => (
          <div key={category.id} className="showcase-shot" data-shown={category.id === open || undefined}>
            <Image src={photoSrc(category.photo)} alt="" fill sizes={sizes} />
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}
