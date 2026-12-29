# Control audit, 2026-12-29

## Causes found

- Raw inputs, radios, checkboxes and buttons were written directly in `consultation/Fields.tsx`, `Flow.tsx`, `CountrySelect.tsx`, `templates/Decisions.tsx`, `Filters.tsx`, `ui/Actions.tsx` and `layout/Header.tsx`, each with its own CSS.
- The staff layout loaded only `global.css` and `staff.css`, without the shared control styles or motion tokens. Staff pages used native selects, a native date input and raw buttons and links.
- The country list was positioned inside the form, so it could not flip.

## Inventory

Library links are under `https://ui.shadcn.com/docs/components/radix/`. Details in [ui-sources](ui-sources.md).

| Routes | Old | Replacement | Library | States exercised | Exceptions |
|---|---|---|---|---|---|
| /consultation/, services, checklists, study articles | native radios | RadioGroup | [radio-group](https://ui.shadcn.com/docs/components/radix/radio-group) | idle, selected, invalid, focus, arrows | none |
| /consultation/, checklists | native checkboxes | Checkbox, CheckboxGroup | [checkbox](https://ui.shadcn.com/docs/components/radix/checkbox) | unchecked, checked, invalid, disabled, touch | no mixed state exists |
| /consultation/, checklists | inline Radix progress | Steps, Meter | [progress](https://ui.shadcn.com/docs/components/radix/progress) | empty, partial, full | none |
| consultation, blog, checklists, FAQ, staff | native selects (staff), popover only (public) | Select | [select](https://ui.shadcn.com/docs/components/radix/select), [sheet](https://ui.shadcn.com/docs/components/radix/sheet) | placeholder, open, flipped, selected, invalid, reset | none |
| /consultation/ | inline country list, raw clear button | Combobox | [popover](https://ui.shadcn.com/docs/components/radix/popover) | open, filtered, empty, cleared, selected | Base UI combobox not used |
| /admin/submissions/ | native date input | DatePicker | [calendar](https://ui.shadcn.com/docs/components/radix/calendar) | empty, open, selected, cleared | none |
| all public | Languages (code only) | LanguageSwitcher | [dropdown-menu](https://ui.shadcn.com/docs/components/radix/dropdown-menu) pattern | closed, open, current, RTL | disclosure of links |
| forms, filters, copy fallback, staff | raw inputs and textareas | TextField, TextareaField, SearchField, Input | [field](https://ui.shadcn.com/docs/components/radix/field), [input-group](https://ui.shadcn.com/docs/components/radix/input-group) | idle, filled, invalid, read-only, disabled | none |
| staff, header, drawer | raw buttons | Button, IconButton, Trigger | [button](https://ui.shadcn.com/docs/components/radix/button) | hover, focus, pressed, busy, expanded | none |
| staff, articles, header | raw links | AnimatedTextLink, AnchorLink, SkipLink | native links | hover, focus, current | logo, breadcrumb and card links |
| home, FAQ, footer | inline Radix accordion | AccordionItem | [accordion](https://ui.shadcn.com/docs/components/radix/accordion) | closed, open | none |
| staff | inline Radix dialogs | Modal, ConfirmModal | [dialog](https://ui.shadcn.com/docs/components/radix/dialog), [alert-dialog](https://ui.shadcn.com/docs/components/radix/alert-dialog) | open, nested select, cancel | none |
| consultation, staff, blog | plain status text, inline pager | Notice, Pagination | [alert](https://ui.shadcn.com/docs/components/radix/alert), [pagination](https://ui.shadcn.com/docs/components/radix/pagination) | success, error | pager only appears past one page |

## Checks

- `npm test` runs `tests/controls.test.ts`, an AST scan for raw controls.
- `npm run e2e` runs `tests/controls.spec.ts`, which checks computed styles on every public template in four locales at 1440 and 375px, open menus, consultation branches, busy and failed submission, staff screens, dialogs, 200% zoom equivalents and forced colors. Set `CONTROL_INVENTORY=file.json` to export the inventory.
- `node tests/capture-controls.mjs after` refreshes screenshots against `npm run dev`.
- Preview: `/dev/components/` under `npm run dev`. Production returns 404.

## Results

Lint, typecheck, 8 unit tests, build and 62 end-to-end tests passed in Chromium. The audit covered 340 page states across 137 routes and 12,163 rendered controls with no findings. See [inventory.csv](controls/inventory.csv) and the screenshots in `controls/before` and `controls/after`.

Not covered: WebKit (not installed), real devices, screen readers, and the staff error boundary, which was migrated but not triggered.
