import { purposeOf } from "@/content/routes";
import type { Locale } from "@/content/routes";
import { intake } from "@/messages/intake";
import { isWizardKey, wizardText } from "@/messages/wizard";
import { categoryOf, display, groups, label, type Key, type Step } from "./intake";

export type SummaryRow = { key: string; label: string; value: string; dir: "ltr" | "auto" };
export type SummarySection = { step: Step; title: string; rows: SummaryRow[] };

/** Answers in the order the form asks them, whatever order they were stored in. */
export function summarize(l: Locale, fields: Partial<Record<string, string>>, complete = false): SummarySection[] {
  const { purpose } = fields;
  const category = categoryOf(purpose, fields.category);
  const order: string[][] = groups(purpose, fields.category).map((group) => [...group]);
  if (category === "legacy") order[1] = order[1].filter((key) => key !== "category");
  if (complete) {
    // Stored requests may hold answers outside the current flow. Staff still see all of them.
    if (!order[1].includes("purpose") && !fields.category) order[1].splice(1, 0, "purpose");
    const listed = new Set([...order.flat(), "purpose"]);
    order[3].unshift(...Object.keys(fields).filter((key) => !listed.has(key)));
  }

  const short = (key: string) => {
    const special =
      key === "purpose" && category === "visa"
        ? "sumVisaType"
        : key === "stage" && category === "digital"
          ? "sumAssistance"
          : key === "stage" && purpose === purposeOf("family")
            ? "sumRelative"
            : key === "stage" && category === "legacy"
              ? ""
              : `sum${key.charAt(0).toUpperCase()}${key.slice(1)}`;
    return isWizardKey(special) ? wizardText(l, special) : (label(l, key as Key, purpose) ?? key);
  };

  return ([0, 1, 2, 3] as const)
    .map((step) => ({
      step,
      title: step === 3 ? wizardText(l, "sumOther") : intake[l].steps[step],
      rows: order[step].flatMap((key) => {
        const value = fields[key];
        return value
          ? [
              {
                key,
                label: short(key),
                value: display(l, key, value, purpose),
                dir: key === "email" || key === "phone" ? ("ltr" as const) : ("auto" as const),
              },
            ]
          : [];
      }),
    }))
    .filter((section) => section.rows.length > 0);
}
