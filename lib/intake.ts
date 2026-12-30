import { z } from "zod";
import { purposeOf, type Locale, title, translate } from "@/content/routes";
import { countries, destinationForService, officeCountry } from "@/content/destinations";
import { categoryById, categoryOfPurpose, legacyServices, publishedOffers, registry } from "@/content/registry";
import { contactOptions, flowText, goalOptions, timingOptions } from "@/messages/flows";
import { serviceIds, stages } from "@/content/services";
import { intake } from "@/messages/intake";

export type Key = keyof typeof intake.en.labels | "category" | "goal" | "details";
export type Answers = Partial<Record<Key, string>>;
export type Errors = Partial<Record<Key, keyof typeof intake.en.errors>>;
export type Step = 0 | 1 | 2 | 3;
type Options = Record<string, string>;

export const limits = { name: 100, phone: 32, email: 254, location: 100, tools: 160, details: 800, notes: 800 };
export const sample = { name: "Salma Demo", contact: "whatsapp", phone: "+1 202 555 0143", email: "salma@example.com" };
/** Email is needed only by people who want an email back. */
export const optional = (key: Key, purpose?: string, contact?: string) =>
  (key === "email" && contact !== "email") ||
  key === "notes" ||
  key === "tools" ||
  key === "location" ||
  key === "details" ||
  (key === "destination" && purpose === "unsure");

const fieldNames: Key[] = [...(Object.keys(intake.en.labels) as Key[]), "category", "goal", "details"];
export const submission = z.strictObject({
  id: z.uuid(),
  fields: z.partialRecord(z.enum(fieldNames), z.string().max(limits.notes)),
});
export const draft = submission.pick({ id: true, fields: true }).extend({
  step: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
});
export type Draft = z.infer<typeof draft>;

/** Published services outside the three categories. A single one is offered by its own name, with no second question. */
const others = legacyServices.filter((item) => item.published).map((item) => item.route);
const only = others.length === 1 ? String(others[0]) : undefined;

const service = (purpose?: string) => serviceIds.some((id) => String(id) === purpose);
const fixedDestination = (purpose?: string) => (service(purpose) ? destinationForService(Number(purpose)) : undefined);

/** The flow a purpose belongs to. Purposes outside the registry keep their earlier flow. */
export function categoryOf(purpose?: string, category?: string): string | undefined {
  if (!purpose) return category;
  if (purpose === "unsure") return "unsure";
  return categoryOfPurpose(purpose)?.id ?? (service(purpose) ? "legacy" : category);
}

// This allowlist drives the form, draft, review and server projection.
// No income field until the office approves collection rules.
export function groups(purpose?: string, chosen?: string): [Key[], Key[], Key[], Key[]] {
  const category = categoryOf(purpose, chosen);
  const project: Key[] = ["category"];
  const profile: Key[] = ["profile"];
  if (category === "visa") project.push("purpose", "destination");
  if (category === "residency") project.push("destination", "goal");
  if (category === "digital") project.push("stage");
  if (category === "unsure") project.push("destination");
  if (category === "legacy" && (!only || purpose !== only)) project.push("purpose");
  if (category) project.push("timing");
  if (category === "visa" || category === "residency") profile.unshift("nationality", "residence");
  if (category === "visa") profile.push("visa");
  if (service(purpose) && category !== "digital") profile.push("stage");
  if (category === "digital") profile.push("details");
  if (purpose === purposeOf("appointments")) profile.push("location");
  if (purpose === purposeOf("digitalSolutions")) profile.push("tools");
  return [["role", "name", "contact", "phone", "email", "language"], project, profile, ["notes", "consent"]];
}

const offers = (locale: Locale, id: string, current?: string): Options => {
  const category = categoryById(id);
  return Object.fromEntries(
    (category ? publishedOffers(category) : [])
      .filter((offer) => !offer.contextual || offer.id === current)
      .map((offer) => [offer.id, translate(locale, offer.label)]),
  );
};

export function choices(locale: Locale, key: string, purpose?: string): Options | undefined {
  const text = intake[locale];
  switch (key) {
    case "purpose":
      return {
        ...Object.fromEntries(serviceIds.map((id) => [id, title(locale, id)])),
        ...offers(locale, "visa"),
        ...text.purpose,
        other: offers(locale, "visa").other,
      };
    case "category":
      return {
        ...Object.fromEntries(registry.map((category) => [category.id, translate(locale, category.label)])),
        ...(others.length || categoryOf(purpose) === "legacy"
          ? {
              legacy:
                only && (!purpose || purpose === only || categoryOf(purpose) !== "legacy")
                  ? title(locale, +only)
                  : flowText(locale, "legacy"),
            }
          : {}),
        unsure: text.purpose.unsure,
      };
    case "goal":
      return goalOptions(locale);
    case "contact":
      return contactOptions(locale);
    case "timing":
      return timingOptions(locale);
    case "nationality":
    case "residence": {
      // Most visitors are in Morocco, so it comes first.
      const all = countries(locale),
        home = officeCountry.toLowerCase();
      return { [home]: all[home], ...all };
    }
    case "destination":
      return { unsure: text.destination.unsure, ...countries(locale) };
    case "stage": {
      if (purpose === purposeOf("family")) return text.relationship;
      if (categoryOf(purpose) === "digital") return offers(locale, "digital");
      if (!service(purpose)) return;
      const options = stages(locale, Number(purpose));
      // The Morocco branch is a separate purpose (14), never a visa stage.
      return options;
    }
    case "role":
    case "profile":
    case "language":
    case "visa":
      return text[key];
    case "consent":
      return { yes: flowText(locale, "agreed") };
  }
}

/** Options shown in the form, narrowed to the chosen flow. */
export function formChoices(locale: Locale, key: Key, fields: Answers): Options | undefined {
  if (key !== "purpose") return choices(locale, key, fields.purpose);
  if (categoryOf(fields.purpose, fields.category) === "visa") return offers(locale, "visa", fields.purpose);
  const ids = new Set([...others.map(String), fields.purpose]);
  return Object.fromEntries([...ids].filter((id) => service(id)).map((id) => [id!, title(locale, Number(id))]));
}

export function label(locale: Locale, key: Key, purpose?: string, chosen?: string) {
  const text = intake[locale];
  const labels: Record<string, string> = text.stage;
  const category = categoryOf(purpose, chosen);
  if (key === "category" || key === "goal" || key === "details") return flowText(locale, key);
  if (key === "purpose" && category === "visa") return flowText(locale, "visaType");
  if (key === "stage" && category === "digital") return flowText(locale, "assistance");
  if (key === "stage" && purpose === purposeOf("family")) return flowText(locale, "relative");
  return key === "stage" && purpose && service(purpose) ? labels[purpose] : text.labels[key];
}

export function display(locale: Locale, key: string, value: string, purpose?: string): string {
  if (key === "stage" && !purpose) {
    for (const id of serviceIds) {
      const options = choices(locale, key, String(id));
      if (options && Object.hasOwn(options, value)) return options[value];
    }
  }
  if (key === "destination" && value === "other") return intake[locale].destination.other;
  const options = choices(locale, key, purpose);
  return options && Object.hasOwn(options, value) ? options[value] : value;
}

export function project(fields: Answers): Answers {
  const result: Answers = {};
  const category = categoryOf(fields.purpose, fields.category);
  const source = { ...fields, category: fields.category ?? category };
  const keys = groups(fields.purpose, category).flat();
  // Keep the purpose stored even when the category implies it.
  if (!keys.includes("purpose")) keys.splice(keys.indexOf("category") + 1, 0, "purpose");
  for (const key of keys) {
    const value = source[key]?.trim();
    if (value) result[key] = value;
  }
  return result;
}

const implied = (category?: string) =>
  category === "unsure" ? "unsure" : category === "legacy" ? only : categoryById(category)?.purpose;

export function change(fields: Answers, key: Key, value: string): Answers {
  if (key !== "purpose" && key !== "category") return { ...fields, [key]: value };
  const before = categoryOf(fields.purpose, fields.category);
  const purpose = key === "category" ? (value === before ? fields.purpose : implied(value)) : value;
  const category = key === "category" ? value : categoryOf(value, fields.category);
  if (purpose === fields.purpose && category === before) return fields;
  const next: Answers = { ...fields, category, purpose };
  delete next.stage;
  if (fixedDestination(fields.purpose)) delete next.destination;
  const fixed = fixedDestination(purpose);
  if (fixed) next.destination = fixed;
  return project(next);
}

export function initialFields(locale: Locale, source: unknown): Answers {
  const fields: Answers = { language: locale };
  const intent = z.record(z.string(), z.unknown()).safeParse(source);
  if (!intent.success) return fields;
  const data = intent.data;
  if (String(data.purpose) === purposeOf("entrepreneur") && data.stage === "local")
    data.purpose = purposeOf("businessSetup");
  for (const key of ["purpose", "role", "destination", "stage", "location", "tools"] as const) {
    const value = key === "purpose" && typeof data[key] === "number" ? String(data[key]) : data[key];
    if (typeof value !== "string") continue;
    if (key === "tools" || key === "location") {
      fields[key] = value.slice(0, limits[key]);
    } else {
      const options = choices(locale, key, fields.purpose);
      if (options && Object.hasOwn(options, value)) fields[key] = value;
    }
  }
  if (!fields.purpose && typeof data.category === "string" && categoryById(data.category)) {
    fields.category = data.category;
    fields.purpose = implied(data.category);
  }
  const fixed = fixedDestination(fields.purpose);
  if (fixed) fields.destination = fixed;
  const selected = project(fields);
  // A destination CTA can arrive before the visitor has chosen a service.
  if (!selected.category && fields.destination) selected.destination = fields.destination;
  return selected;
}

const email = z.email();
const phone = z
  .string()
  .regex(/^\+?[\d٠-٩۰-۹ .()-]+$/)
  .refine((value) => {
    const digits = value.replace(/[^\d٠-٩۰-۹]/g, "").length;
    return digits >= 7 && digits <= 15;
  });

export function validate(fields: Answers, step?: Step): Errors {
  const errors: Errors = {};
  const visible = groups(fields.purpose, fields.category);
  for (const key of step === undefined ? visible.flat() : visible[step]) {
    const value = fields[key]?.trim();
    const options = choices("en", key, fields.purpose);
    if (!value) {
      if (!optional(key, fields.purpose, fields.contact)) errors[key] = key === "consent" ? "consent" : "required";
    } else if (
      (options && !Object.hasOwn(options, value)) ||
      (key === "category" && fields.purpose && categoryOf(fields.purpose) !== value)
    ) {
      errors[key] = "invalid";
    } else if (key in limits && value.length > limits[key as keyof typeof limits]) {
      errors[key] = "long";
    } else if (key === "name" && !/\p{L}/u.test(value)) {
      errors[key] = "name";
    } else if (key === "email" && !email.safeParse(value).success) {
      errors[key] = "email";
    } else if (key === "phone" && !phone.safeParse(value).success) {
      errors[key] = "phone";
    }
  }
  return errors;
}
