import { AnimatedTextLink } from "@/components/ui/AnimatedTextLink";
import { Select } from "@/components/ui/Select";
import { Checkbox, RadioGroup } from "@/components/ui/Choice";
import { FieldGroup, TextareaField, TextField, type Guidance } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Summary } from "@/components/ui/Summary";
import { summarize } from "@/lib/summary";
import { routeId, href, title, type Locale } from "@/content/routes";
import { guide } from "@/lib/guidance";
import {
  categoryOf,
  formChoices,
  groups,
  limits,
  optional,
  project,
  type Answers,
  type Errors,
  type Key,
  type Step,
} from "@/lib/intake";
import { intake } from "@/messages/intake";
import { CountrySelect } from "./CountrySelect";
import styles from "./intake.module.css";

type Props = {
  locale: Locale;
  fields: Answers;
  errors: Errors;
  update: (key: Key, value: string) => void;
  /** Called when the visitor leaves a text field. */
  check: (key: Key, next: EventTarget | null) => void;
};

const typing = {
  name: { type: "text", autoComplete: "name", autoCapitalize: "words", spellCheck: false, icon: "user" },
  email: { type: "email", autoComplete: "email", icon: "email" },
  phone: { type: "tel", autoComplete: "tel", icon: "call" },
  location: { type: "text", autoComplete: "off", autoCapitalize: "words" },
  tools: { type: "text", autoComplete: "off" },
} as const;

const icons: Partial<Record<Key, Record<string, IconName>>> = {
  role: { applicant: "user", helper: "people" },
  contact: { whatsapp: "whatsapp", phone: "call", email: "email" },
  category: { visa: "plane", residency: "home", digital: "monitor", legacy: "business", unsure: "question" },
  goal: { work: "business", study: "study", family: "heart", other: "more", unsure: "question" },
  profile: { employee: "business", entrepreneur: "idea", student: "study", other: "more" },
};
const digitalIcons = { paper: "folder", forms: "monitor", admin: "document", other: "more" } as const;

const countryFields = new Set<Key>(["destination", "nationality", "residence"]);

function IntakeField({ locale, fields, errors, update, check, name }: Props & { name: Key }) {
  const required = !optional(name, fields.purpose, fields.contact);
  const { label: caption, placeholder, hint, error } = guide(locale, name, fields, errors[name]);
  const options = formChoices(locale, name, fields);
  const value = (name === "category" ? categoryOf(fields.purpose, fields.category) : fields[name]) ?? "";
  const onChange = (next: string) => update(name, next);
  const shared: Guidance & { l: Locale } = {
    l: locale,
    field: name,
    hint,
    error,
    marker: required ? undefined : "optional",
  };
  // An empty dir="auto" control falls back to LTR, so follow the page until there is text.
  const text = {
    ...shared,
    name,
    required,
    value,
    placeholder,
    label: caption,
    maxLength: limits[name as keyof typeof limits],
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
    onBlur: (event: { relatedTarget: EventTarget | null }) => check(name, event.relatedTarget),
  };
  const dir = value ? "auto" : undefined;

  // Short lists are one tap away. Longer lists and the prefilled language stay in a dropdown.
  if (
    options &&
    name !== "language" &&
    name !== "consent" &&
    !countryFields.has(name) &&
    Object.keys(options).length <= 5
  ) {
    const marks = name === "stage" && categoryOf(fields.purpose) === "digital" ? digitalIcons : icons[name];
    return (
      <RadioGroup
        {...shared}
        name={name}
        label={caption}
        options={options}
        icons={marks}
        value={value}
        variant="tile"
        required={required}
        onChange={onChange}
      />
    );
  }
  if (name === "consent") {
    return (
      <div className={styles.consent}>
        <AnimatedTextLink variant="emphasis" href={href(locale, routeId.privacy)}>
          {title(locale, routeId.privacy)}
        </AnimatedTextLink>
        <Checkbox
          variant="card"
          field={name}
          error={error}
          name={name}
          required={required}
          checked={value === "yes"}
          onChange={(next) => onChange(next ? "yes" : "")}
        >
          {caption}
        </Checkbox>
      </div>
    );
  }
  if (countryFields.has(name) && options) {
    return (
      <CountrySelect
        {...shared}
        placeholder={placeholder}
        locale={locale}
        caption={caption}
        options={options}
        value={value}
        control={{ name, required }}
        onChange={onChange}
      />
    );
  }
  if (options) {
    return (
      <Select
        {...shared}
        name={name}
        label={caption}
        options={options}
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={onChange}
      />
    );
  }
  if (name === "notes" || name === "details") {
    return <TextareaField {...text} rows={3} dir={dir} autoComplete="off" />;
  }
  const kind = typing[name as keyof typeof typing];
  return <TextField {...text} {...kind} dir={kind.type === "text" ? dir : "ltr"} enterKeyHint="next" />;
}

type Navigation = { edit: (step: Step) => void };

function Review({ locale, fields, edit }: Pick<Props, "locale" | "fields"> & Navigation) {
  const text = intake[locale];
  return (
    <div className={`summary-list ${styles.review}`}>
      {summarize(locale, project(fields))
        .filter((section) => section.step < 3)
        .map(({ step, title: heading, rows }) => (
          <Summary
            key={step}
            title={heading}
            rows={rows}
            index={step + 1}
            action={
              <Button
                variant="secondary"
                size="small"
                onClick={() => edit(step)}
                aria-label={`${text.edit}: ${heading}`}
              >
                <Icon name="edit" size={18} />
                {text.edit}
              </Button>
            }
          />
        ))}
    </div>
  );
}

export function Fields({ step, edit, ...props }: Props & Navigation & { step: Step }) {
  return (
    <>
      {step === 3 && <Review locale={props.locale} fields={props.fields} edit={edit} />}
      <FieldGroup className={styles.group}>
        {groups(props.fields.purpose, props.fields.category)[step].map((name) => (
          <IntakeField {...props} key={name} name={name} />
        ))}
      </FieldGroup>
    </>
  );
}
