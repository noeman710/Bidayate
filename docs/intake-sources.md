# Consultation source log

Screens 28–29. Selected before implementation on 2026-12-28. All code links below are the public shadcn/ui `new-york-v4` registry JSON. Inspected the embedded TSX including the small-screen layouts; [upstream MIT license](https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md) reproduced below. Registry markup is adapted to the site's CSS and native form controls, not installed as a second component system.

| ID | Local target | Source | Retain / adapt | Kit ref | State |
| --- | --- | --- | --- | --- | --- |
| IN1 | `components/consultation/Flow.tsx` | [signup-01 block: page + form](https://ui.shadcn.com/r/styles/new-york-v4/signup-01.json) | Centered constrained single-column form, title and description, grouped controls and actions. Widen for translated copy; remove card chrome, sign-up and external actions. | 04 | Inspected |
| IN2 | `components/consultation/Fields.tsx` | [field-demo](https://ui.shadcn.com/r/styles/new-york-v4/field-demo.json), [field](https://ui.shadcn.com/r/styles/new-york-v4/field.json), [field guide](https://ui.shadcn.com/docs/forms/react-hook-form) | Fieldsets, headings, explanatory copy, groups, compact grid, comments, horizontal actions. Stack the grid on mobile, omit separators, show one group per step. Reserve error space and associate labels, invalid state and translated messages. | 04 | Inspected |
| IN3 | `components/consultation/Fields.tsx` | [input](https://ui.shadcn.com/r/styles/new-york-v4/input.json), [textarea](https://ui.shadcn.com/r/styles/new-york-v4/textarea.json), [native-select](https://ui.shadcn.com/r/styles/new-york-v4/native-select.json), [field-radio](https://ui.shadcn.com/r/styles/new-york-v4/field-radio.json), [field-checkbox](https://ui.shadcn.com/r/styles/new-york-v4/field-checkbox.json) | Full-width text fields and select with inset chevron, horizontal choice and consent labels. Native input semantics, larger touch targets, no shadows, logical placement. | 04 | Inspected |
| IN4 | `components/consultation/Flow.tsx` | [progress](https://ui.shadcn.com/r/styles/new-york-v4/progress.json) | Radix root and translated indicator, localized current step and total, reverse travel in RTL. | 01, 04 | Inspected |
| IN5 | `components/consultation/Fields.tsx` | [item-demo](https://ui.shadcn.com/r/styles/new-york-v4/item-demo.json) | Stacked title, details and trailing action items for review. Use definition lists, allow wrapping and remove outlines. | 04 | Inspected |
| IN6 | `components/consultation/Flow.tsx` | [button](https://ui.shadcn.com/r/styles/new-york-v4/button.json), [button-loading](https://ui.shadcn.com/r/styles/new-york-v4/button-loading.json), [alert-destructive](https://ui.shadcn.com/r/styles/new-york-v4/alert-destructive.json) | Inline primary, secondary and link actions, disabled busy button with status text instead of looping spinner, error title and recovery advice without decorative icon. | 01, 04 | Inspected |
| IN7 | `components/consultation/Flow.tsx` | [empty-demo](https://ui.shadcn.com/r/styles/new-york-v4/empty-demo.json) | Centered result header, optional icon, description, two adjacent actions and secondary text links. Wrap on mobile, distinguish receipt from direct visits. | 05 | Inspected |

Selection notes: [Contact2](https://www.shadcnblocks.com/block/contact2) exposed a description but no source in the fetched view, so no code used. [Westport](https://www.framer.com/marketplace/templates/westport/) suggests keeping one dominant action; [Pellam & Co.](https://www.framer.com/marketplace/templates/pellam-co/) describes progress cues. [Awwwards scrolling](https://www.awwwards.com/websites/scrolling/) provided context only: avoid horizontal scrolling in text-heavy flows. No template or showcase code, media, sticky narrative or scroll interception used. Icons come from the project's shared Iconsax adapter, not the example icon libraries. No photos in these screens.

## shadcn/ui notice

MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
