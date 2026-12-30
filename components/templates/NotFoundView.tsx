import type { CSSProperties } from "react";
import { routeId, type Locale } from "@/content/routes";
import { photoSrc } from "@/content/photos";
import { covers } from "@/content/site";
import { text } from "@/messages/site";
import { ResponsiveGrid } from "../layout/Grid";
import { AnimatedErrorNumber } from "../sections/not-found/AnimatedErrorNumber";
import { ErrorImage } from "../sections/not-found/ErrorImage";
import { ErrorRecoveryActions } from "../sections/not-found/ErrorRecoveryActions";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** Shared by not-found.tsx and the server-rendered 404 that proxy.ts serves. */
export function NotFoundView({ l }: { l: Locale }) {
  return (
    <ResponsiveGrid className="not-found">
      <div className="not-found-copy">
        <AnimatedErrorNumber />
        <h1 className="error-reveal" style={step(3)}>
          {text(l, "lostTitle")}
        </h1>
        <p className="error-reveal" style={step(4)}>
          {text(l, "lostLead")}
        </p>
        <ErrorRecoveryActions l={l} step={5} />
      </div>
      <ErrorImage src={photoSrc(covers[routeId.notFound])} alt={text(l, "lostAlt")} />
    </ResponsiveGrid>
  );
}
