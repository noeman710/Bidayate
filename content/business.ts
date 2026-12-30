import { text, type Key } from "@/messages/site";
import { photoFocus, photoSrc } from "./photos";
import type { Intent } from "./registry";
import { purposeOf, routeId, type Locale } from "./routes";

/** Setup and legal support for agencies and companies, shown as its own Home section. */
export const business = {
  route: routeId.businessSetup,
  intent: { purpose: purposeOf("businessSetup") } satisfies Intent,
};

const steps: { id: string; title: Key; detail: Key; photo: string }[] = [
  { id: "form", title: "setupForm", detail: "setupFormText", photo: "business" },
  { id: "papers", title: "setupPapers", detail: "setupPapersText", photo: "agreement" },
  { id: "register", title: "setupRegister", detail: "setupRegisterText", photo: "meeting" },
  { id: "place", title: "setupPlace", detail: "setupPlaceText", photo: "premises" },
];

export const businessSteps = (l: Locale) =>
  steps.map((step) => ({
    id: step.id,
    title: text(l, step.title),
    detail: text(l, step.detail),
    image: photoSrc(step.photo),
    focus: photoFocus(step.photo),
  }));
