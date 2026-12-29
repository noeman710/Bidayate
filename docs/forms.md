# Form usability and input guidance

Screenshots are in `docs/forms/`. Regenerate them with `node tests/capture-navigation-forms.mjs forms`.

## Shared components

- `components/ui/Field.tsx`: `FormField`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldGroup`, `Input`, `TextField`, `TextareaField`, `SearchField`.
- `components/ui/Choice.tsx`: `RadioGroup` and `Checkbox` render through `FormField` and accept guidance. `RadioGroup` supports per-choice descriptions.
- `components/ui/Select.tsx`, `Combobox.tsx`, `DatePicker.tsx`: same structure, plus a read-only state. The combobox has separate closed and searching placeholders.
- `styles/controls.css`: 8 px label gap, 6 px helper gap, 24 px between fields, 32 px between sections, 14 px helper and error text.

## Content

- `messages/forms.ts` holds placeholders, hints and errors in English, Arabic, French and Spanish.
- `lib/guidance.ts` derives consultation guidance from the current answers. `lib/intake.ts` is unchanged.
- `components/admin/content.ts` holds staff guidance. The staff workspace is English only; article examples follow the article language.

## Decisions

- Helpers still enter their own contact details, as the form already required. The explanation now appears under the choice.
- The preferred contact language keeps its prefill from the site language, and the article language keeps English.
- Staff sign-in, invitation role, and article topic, cover and related service start empty. Inline checks mirror the server rules, which are unchanged.
- Filters keep an explicit "all" state with a descriptive label. Service and checklist radio groups keep their existing default.
- There is no contact form, and the staff demo has no password field.

## Update, 2026-12-29

In the consultation form, lists of up to five answers are one-tap tiles and only optional fields carry a marker. Language, destination and longer lists remain dropdowns. See [UI sources](ui-sources.md).
