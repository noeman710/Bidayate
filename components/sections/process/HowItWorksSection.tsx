import { processFor } from "@/content/process";
import type { Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { SectionWrapper } from "../../layout/Grid";
import { Consult } from "../../ui/Actions";
import { ProcessStickyVisual } from "./ProcessStickyVisual";

export function HowItWorksSection({ l }: { l: Locale }) {
  return (
    <SectionWrapper layout="grid" className="process" aria-labelledby="process-title">
      <ProcessStickyVisual steps={processFor(l)} label={text(l, "processProgress")}
        intro={<div className="process-intro"><h2 id="process-title">{text(l, "processTitle")}</h2><p>{text(l, "processLead")}</p></div>}
        action={<Consult l={l} label="processStart" size="large" showArrow />} />
    </SectionWrapper>
  );
}
