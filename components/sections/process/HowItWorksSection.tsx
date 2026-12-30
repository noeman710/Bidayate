import { processFor } from "@/content/process";
import type { Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { SectionWrapper } from "../../layout/Grid";
import { Consult, type Intent } from "../../ui/Actions";
import { SharedConsult } from "../PageCTA";
import { ProcessStickyVisual } from "./ProcessStickyVisual";

/** `intent` prefills the consultation on inner pages. */
export function HowItWorksSection({ l, intent }: { l: Locale; intent?: Intent }) {
  const Start = intent ? SharedConsult : Consult;
  return (
    <SectionWrapper layout="grid" className="process" aria-labelledby="process-title">
      <ProcessStickyVisual
        steps={processFor(l)}
        label={text(l, "processProgress")}
        intro={
          <div className="process-intro">
            <h2 id="process-title">{text(l, "processTitle")}</h2>
            <p>{text(l, "processLead")}</p>
          </div>
        }
        action={<Start l={l} intent={intent} label="processStart" size="large" showArrow />}
      />
    </SectionWrapper>
  );
}
