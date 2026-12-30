import Image from "next/image";
import type { CSSProperties } from "react";
import { business, businessSteps } from "@/content/business";
import { isHidden } from "@/content/registry";
import { href, type Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { ResponsiveGrid, SectionWrapper } from "../layout/Grid";
import { Consult } from "../ui/Actions";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { PageTone } from "./PageTone";

const vars = (values: Record<string, number>) => values as CSSProperties;

/** Setup and legal support for agencies and companies. The page turns navy around it, then one step fills the screen at a time. */
export function BusinessSection({ l }: { l: Locale }) {
  if (isHidden(business.route)) return null;
  const steps = businessSteps(l);
  return (
    <SectionWrapper className="tone setup" data-theme="dark" aria-labelledby="setup-title">
      <PageTone />
      <ResponsiveGrid className="setup-head">
        <h2 id="setup-title">{text(l, "setupTitle")}</h2>
        <div className="setup-intro">
          <p>{text(l, "businessIntro")}</p>
          <div className="actions">
            <Consult l={l} intent={business.intent} label="discussBusiness" inverse showArrow />
            <AnimatedTextLink className="jump" variant="emphasis" href={href(l, business.route)}>
              {text(l, "setupMore")}
            </AnimatedTextLink>
          </div>
        </div>
      </ResponsiveGrid>
      <div className="setup-track" style={vars({ "--steps": steps.length })}>
        <div className="setup-stage">
          <ul className="setup-steps">
            {steps.map((step, i) => (
              <li key={step.id} className="setup-step" style={vars({ "--i": i })}>
                <span className="setup-photo">
                  <Image
                    src={step.image}
                    alt=""
                    fill
                    sizes="(max-width: 1023px) 96vw, 50vw"
                    style={{ objectPosition: step.focus }}
                  />
                </span>
                <div className="setup-copy">
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="setup-rail" aria-hidden="true">
            {steps.map((step, i) => (
              <span key={step.id} style={vars({ "--i": i })} />
            ))}
          </div>
        </div>
      </div>
      <p className="setup-note">{text(l, "setupNote")}</p>
    </SectionWrapper>
  );
}
