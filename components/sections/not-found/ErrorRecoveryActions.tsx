import type { CSSProperties } from "react";
import { routeId, href, sitemapRoute, type Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { AnimatedTextLink } from "../../ui/AnimatedTextLink";
import { Button } from "../../ui/Button";

export function ErrorRecoveryActions({ l, step }: { l: Locale; step: number }) {
  return (
    <div
      className="actions error-actions error-reveal"
      data-closing="recovery"
      style={{ "--i": step } as CSSProperties}
    >
      <Button href={href(l, routeId.home)} size="large" showArrow>
        {text(l, "lostHome")}
      </Button>
      <AnimatedTextLink href={href(l, sitemapRoute)} variant="emphasis">
        {text(l, "lostSitemap")}
      </AnimatedTextLink>
    </div>
  );
}
