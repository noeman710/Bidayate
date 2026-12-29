import type { Locale } from "@/content/routes";
import { formText, isFormKey, type FormKey } from "@/messages/forms";
import { intake } from "@/messages/intake";
import { categoryOf, label, limits, optional, type Answers, type Errors, type Key, type Step } from "./intake";

/**
 * Presentation-only guidance for the consultation form. Everything is derived
 * from the current answers, so no wording outlives a change of service.
 */

export type Guide = { label: string; placeholder?: string; hint?: string; error?: string };

const capital = (key: string) => key.charAt(0).toUpperCase() + key.slice(1);
const known = (key: string, fallback: FormKey): FormKey => (isFormKey(key) ? key : fallback);

const tripNotes: Record<string, [FormKey, FormKey]> = {
  "6": ["notesFamilyPlaceholder", "notesFamilyHint"],
  "7": ["notesStudyPlaceholder", "notesStudyHint"],
  "8": ["notesWorkPlaceholder", "notesWorkHint"],
  "9": ["notesProjectPlaceholder", "notesProjectHint"],
  "14": ["notesProjectPlaceholder", "notesProjectHint"],
  tourist: ["notesTripPlaceholder", "notesTripHint"],
  visitor: ["notesTripPlaceholder", "notesTripHint"],
  transit: ["notesTripPlaceholder", "notesTripHint"],
  business: ["notesBusinessPlaceholder", "notesTripHint"],
  "13": ["notesAdminPlaceholder", "notesHint"],
  "16": ["detailsPlaceholder", "notesHint"],
};

const tripDestination: Record<string, FormKey> = {
  "6": "destinationFamilyHint", "7": "destinationStudyHint", "8": "destinationWorkHint", transit: "destinationTransitHint",
};

function notesFor(fields: Answers, category?: string): [FormKey, FormKey] {
  if (category === "digital") return ["notesDigitalPlaceholder", "notesDigitalHint"];
  if (category === "residency") {
    if (fields.stage === "renewal") return ["notesRenewalPlaceholder", "notesResidencyHint"];
    return [fields.goal === "study" ? "notesStudyPlaceholder" : "notesResidencyPlaceholder", "notesResidencyHint"];
  }
  return tripNotes[fields.purpose ?? ""] ?? ["notesPlaceholder", "notesHint"];
}

export function stepIntro(l: Locale, step: Step, fields: Answers) {
  if (step === 0) return formText(l, "stepContact");
  if (step === 1) return formText(l, "stepProject");
  if (step === 2) {
    if (categoryOf(fields.purpose, fields.category) === "digital") return formText(l, "stepProfileDigital");
    return formText(l, fields.role === "helper" ? "stepProfileHelper" : "stepProfileSelf");
  }
  return intake[l].hints[step];
}

export function guide(l: Locale, key: Key, fields: Answers, error?: Errors[Key]): Guide {
  const { purpose } = fields;
  const category = categoryOf(purpose, fields.category);
  const helper = fields.role === "helper";
  const t = (k?: FormKey) => (k ? formText(l, k) : undefined);
  let name: FormKey | undefined, placeholder: FormKey | undefined, hint: FormKey | undefined;
  let need = known(`need${capital(key)}`, "needStage");
  let sensitive = false;

  switch (key) {
    case "role":
      name = "roleLabel";
      if (helper) hint = "helperHint";
      break;
    case "name":
    case "email":
    case "phone":
    case "location":
    case "tools":
      placeholder = `${key}Placeholder`;
      if (key === "phone" || key === "location" || key === "tools") hint = `${key}Hint`;
      if (key === "location" || key === "tools") name = `${key}Label`;
      break;
    case "language":
      placeholder = "selectLanguage";
      hint = "languageHint";
      break;
    case "category":
      placeholder = "selectCategory";
      if (!category) hint = "categoryHint";
      break;
    case "purpose":
      if (category === "visa") { placeholder = "selectVisaType"; hint = "visaTypeHint"; need = "needVisaType"; }
      else { placeholder = "selectCategory"; need = "needCategory"; }
      break;
    case "destination":
      placeholder = "selectDestination";
      hint = optional(key, purpose) ? "destinationOptionalHint"
        : category === "residency" ? "destinationResidencyHint"
        : tripDestination[purpose ?? ""] ?? (helper ? "destinationHelperHint" : "destinationHint");
      break;
    case "visa":
      placeholder = "selectVisa";
      break;
    case "goal":
      placeholder = "selectGoal";
      hint = "goalHint";
      break;
    case "profile":
      placeholder = helper ? "selectProfileHelper" : "selectProfile";
      if (helper) name = "profileHelperLabel";
      break;
    case "stage":
      if (category === "digital") { placeholder = "selectAssistance"; hint = "assistanceHint"; need = "needAssistance"; }
      else {
        placeholder = known(`selectStage${purpose}`, "selectStage");
        if (purpose === "6") { hint = "relativeHint"; need = "needRelative"; }
      }
      break;
    case "details":
      name = "detailsLabel";
      placeholder = known(`details${capital(fields.stage ?? "")}Placeholder`, "detailsPlaceholder");
      hint = "detailsHint";
      sensitive = true;
      break;
    case "notes":
      name = "notesLabel";
      [placeholder, hint] = notesFor(fields, category);
      sensitive = true;
      break;
  }

  let message: string | undefined;
  if (error === "required" || error === "invalid" || error === "consent") message = t(need);
  else if (error === "long") message = formText(l, "tooLong").replace("{max}", String(limits[key as keyof typeof limits]));
  else if (error) message = intake[l].errors[error];

  return {
    label: t(name) ?? label(l, key, purpose, fields.category),
    placeholder: t(placeholder),
    hint: sensitive ? `${t(hint)} ${intake[l].notesHint}` : t(hint),
    error: message,
  };
}
