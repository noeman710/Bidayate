"use client";

import { createContext, useContext, useState, type ComponentProps, type ReactNode } from "react";
import { routeId, href, type Locale } from "@/content/routes";
import { pageTitle as title } from "@/content/registry";
import { text } from "@/messages/site";
import type { Closing } from "@/content/closing";
import { Consult, type Intent } from "../ui/Actions";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Button } from "../ui/Button";
import { Photo } from "./PageHero";
import { SectionWrapper } from "../layout/Grid";

// The selection lives only as long as the current page, never in a private URL.
export const ShareIntent = createContext<(intent: Intent) => void>(() => {});
const ChosenIntent = createContext<Intent | undefined>(undefined);

/** A consultation action that follows the choice made on the current page. */
export function SharedConsult({ intent, ...props }: ComponentProps<typeof Consult>) {
  const choice = useContext(ChosenIntent);
  return <Consult {...props} intent={choice ?? intent} />;
}

export function PageContent({ l, closing, children }: { l: Locale; closing: Closing | null; children: ReactNode }) {
  const [choice, setChoice] = useState<Intent>();
  return (
    <ShareIntent.Provider value={setChoice}>
      <ChosenIntent.Provider value={choice}>{children}</ChosenIntent.Provider>
      {closing && <PageCTA l={l} model={closing} choice={choice} />}
    </ShareIntent.Provider>
  );
}

function PageCTA({ l, model, choice }: { l: Locale; model: Closing; choice?: Intent }) {
  const { variant, primary, secondary, mediaId, purposeId, categoryId, destinationId } = model;
  const intent = choice ?? { category: categoryId, purpose: purposeId?.toString(), destination: destinationId };
  const local = purposeId === routeId.entrepreneur && intent.purpose === String(routeId.businessSetup);
  const admitted = purposeId === routeId.study && intent.stage === "admitted";
  const heading = local ? "businessQuestion" : admitted ? "admittedQuestion" : model.titleKey;
  const description = local ? "localHelp" : model.descriptionKey;
  const label = local ? "discussBusiness" : primary.label;

  return (
    <SectionWrapper
      layout="grid"
      className={`closing closing-${variant}`}
      data-closing={variant}
      data-theme="dark"
      aria-labelledby="closing-title"
    >
      <div className="closing-copy">
        <h2 id="closing-title">{text(l, heading)}</h2>
        {description && <p>{text(l, description)}</p>}
      </div>
      <div className="actions">
        {primary.id === routeId.consultation && !model.resume ? (
          <Consult l={l} intent={intent} label={label} showArrow inverse size="large" />
        ) : (
          <Button href={href(l, primary.id, primary.slug)} showArrow size="large" variant="inverse">
            {label ? text(l, label) : title(l, primary.id)}
          </Button>
        )}
        {secondary && (
          <AnimatedTextLink href={href(l, secondary.id, secondary.slug)}>
            {secondary.label ? text(l, secondary.label) : title(l, secondary.id)}
          </AnimatedTextLink>
        )}
      </div>
      {mediaId && (
        <div className="closing-media">
          <Photo name={mediaId} />
        </div>
      )}
    </SectionWrapper>
  );
}
