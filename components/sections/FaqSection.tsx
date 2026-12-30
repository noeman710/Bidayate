import { routeId, href, type Locale } from "@/content/routes";
import { questions, text } from "@/messages/site";
import { SectionWrapper } from "../layout/Grid";
import { Answers } from "../templates/Filters";
import { Button } from "../ui/Button";

/** A short set of answers that open in place, beside a way to the full FAQ. */
export function FaqSection({ l, keys }: { l: Locale; keys: string[] }) {
  const first = questions.find(([key]) => keys.includes(key))?.[0];
  return (
    <SectionWrapper layout="grid" className="faq-section" aria-labelledby="faq-title">
      <div className="copy">
        <h2 id="faq-title">{text(l, "common")}</h2>
        <p>{text(l, "faqLead")}</p>
      </div>
      <div className="faq-list">
        <Answers l={l} keys={keys} query={{ answer: first }} embedded />
      </div>
      <div className="faq-more">
        <h3>{text(l, "faqMoreTitle")}</h3>
        <p>{text(l, "faqMoreText")}</p>
        <Button href={href(l, routeId.faq)} showArrow>
          {text(l, "readAllFaq")}
        </Button>
      </div>
    </SectionWrapper>
  );
}
