# Staff source log

Inspected before implementation, 2026-12-28. Each linked shadcn/ui `new-york-v4` registry response returned HTTP 200. Reviewed TSX structure, dependencies and responsive classes. All rows use the same [MIT license](https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md), retrieved separately and reproduced below. The references are the kit images, not code sources. State at selection: source inspected, render not yet verified.

| ID | Area and local path | Exact shadcn/ui registry source | Retained structure and adaptation | Ref |
|---|---|---|---|---|
| S1 | Login, recovery, reset `components/admin/Access.tsx` | [login-01](https://ui.shadcn.com/r/styles/new-york-v4/login-01.json) and [card](https://ui.shadcn.com/r/styles/new-york-v4/card.json) | Centered narrow card, title and description, stacked field group and full-width submit, recovery link. Replace passwords and social login with local account simulation. | 04, 06 |
| S2 | Workspace `components/admin/Workspace.tsx`, `components/admin/Dialogs.tsx` | [dashboard-01](https://ui.shadcn.com/r/styles/new-york-v4/dashboard-01.json) page, app-sidebar, nav-main, site-header; [sidebar](https://ui.shadcn.com/r/styles/new-york-v4/sidebar.json), [sheet](https://ui.shadcn.com/r/styles/new-york-v4/sheet.json) | Desktop sidebar header, menu, account footer, inset main and header action. Narrow breakpoint switches to left-hand Radix sheet. Only role-specific destinations, no metrics. | 01, 06 |
| S3 | Inbox, articles, accounts `components/admin/Records.tsx`, `app/admin/{submissions,blog,admins}` | [dashboard-01](https://ui.shadcn.com/r/styles/new-york-v4/dashboard-01.json) data-table; [table](https://ui.shadcn.com/r/styles/new-york-v4/table.json), [item](https://ui.shadcn.com/r/styles/new-york-v4/item.json) | Toolbar, column headers, linked title, status, actions. Native rows and server filtering instead of drag and analytics. Mobile uses grouped items with title, descriptions and actions. | 01, 04 |
| S4 | Request detail and editor `app/admin/submissions/[id]`, `components/admin/Editor.tsx` | [dashboard-01](https://ui.shadcn.com/r/styles/new-york-v4/dashboard-01.json) TableCellViewer; [field](https://ui.shadcn.com/r/styles/new-york-v4/field.json), [item](https://ui.shadcn.com/r/styles/new-york-v4/item.json) | Record title and detail stack, paired controls, action footer. Dedicated routes instead of drawer. Read-only value pairs, responsive form grid, RTL text fields. | 04 |
| S5 | All staff controls `components/admin/`, `app/admin/` | [field](https://ui.shadcn.com/r/styles/new-york-v4/field.json), [input](https://ui.shadcn.com/r/styles/new-york-v4/input.json), [textarea](https://ui.shadcn.com/r/styles/new-york-v4/textarea.json), [native-select](https://ui.shadcn.com/r/styles/new-york-v4/native-select.json), [button](https://ui.shadcn.com/r/styles/new-york-v4/button.json) | Labeled native controls, descriptions, primary and secondary actions. Shared CSS tokens and larger targets, native select indicator. | 04 |
| S6 | Invitation, preview and confirmation `components/admin/Dialogs.tsx`, `components/admin/Editor.tsx` | [dialog](https://ui.shadcn.com/r/styles/new-york-v4/dialog.json), [alert-dialog](https://ui.shadcn.com/r/styles/new-york-v4/alert-dialog.json), [card](https://ui.shadcn.com/r/styles/new-york-v4/card.json) | Radix trigger, portal, overlay, centered title, description and responsive footer. Preview uses a card header and image/content groups with a bounded scroll area. | 02, 04 |
| S7 | Error, pending, success, empty `components/admin/`, `app/admin/` | [alert](https://ui.shadcn.com/r/styles/new-york-v4/alert.json), [empty](https://ui.shadcn.com/r/styles/new-york-v4/empty.json), [button](https://ui.shadcn.com/r/styles/new-york-v4/button.json) | Inline announcement, centered empty heading and recovery action. Pending label replaces animation. | 04 |

Media: client-provided `bidayate-kit/assets/bidayate.svg` at `/bidayate.svg`, native ratio on white. Cover previews use the same local `/photos/` assets as the public blog. Icons use the project's `components/ui/Icon` Iconsax adapter. See [main source log](ui-sources.md) for shared assets and credits.

Research only: [Westport](https://www.framer.com/marketplace/templates/westport/) suggested one clear action per screen; [Pellam & Co.](https://www.framer.com/marketplace/templates/pellam-co/) describes editorial grouping but its uppercase type and thin rules conflict with the brief. Reviewed the [Awwwards scrolling directory](https://www.awwwards.com/websites/scrolling/) (MODE., STELA); prefer natural vertical scrolling for reading and editing. No marketplace code, imagery or effects were taken.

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
