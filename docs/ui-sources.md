# Bidayate source register

Inspection date for every row: 2026-12-28. Paths relative to `components/` unless indicated. Initial state: registry code inspected, selected for adaptation. Render evidence tracked separately in QA. Reused IDs denote the same adaptation across routes and languages.

* S = Shadcnblocks, successfully opened unauthenticated registry JSON and inspected TSX. [Free Blocks terms](https://www.shadcnblocks.com/terms) explicitly cover unauthenticated registry items modified inside a client End Product, not standalone redistribution. Not relying on a [paid license](https://www.shadcnblocks.com/license). No upstream images, fonts or example claims retained.
* U = shadcn/ui, [MIT](https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md), inspected registry IDs below relative to `https://ui.shadcn.com/r/styles/new-york-v4/{id}.json`. Radix primitives via `radix-ui`. Adapted classes through `styles/global.css`, logical direction and Iconsax throughout.

|ID|Screen or family|Local implementation|Provider and exact source|Retained → adaptations|Reference|
|---|---|---|---|---|---|
|N|All public navigation|layout/Header.tsx|S [navbar1](https://www.shadcnblocks.com/r/navbar1.json), U sheet|Desktop logo, menu, pair of actions; mobile Sheet with accordion → locale, consultation, sibling disclosure buttons, focus and Back|01,06|
|F|Footer and contact close|layout/Shell.tsx|S [footer2](https://www.shadcnblocks.com/r/footer2.json)|Brand column, mapped groups, stacked legal row → pending contact, locale and CTA, no dividers|01|
|B|Path navigation|layout/Shell.tsx|U breadcrumb|nav, ordered list, current item → dynamic ancestry|06|
|H|Home hero|sections/Blocks.tsx|S [hero1](https://www.shadcnblocks.com/r/hero1.json)|Copy stack with paired actions then image → badge removed, mobile copy first, expand photo span with safe text area|01,04|
|M|Featured services and editorial photo groups|sections/Blocks.tsx|Magic UI [bento-grid](https://magicui.design/r/bento-grid.json), [MIT](https://raw.githubusercontent.com/magicuidesign/magicui/main/LICENSE.md)|Three columns, background, name and linked CTA → asymmetric spans, always-visible arrow, whole tile target, no mask or shadow|01,02,03|
|I|Spain, office, category and service leads|sections/Blocks.tsx, templates/Service.tsx|S [feature1](https://www.shadcnblocks.com/r/feature1.json)|Copy, actions and responsive media grid → expanded destination crop, M mosaic or decision fields|03,04|
|D|Services directory, groups and related navigation|sections/Blocks.tsx|S [feature13](https://www.shadcnblocks.com/r/feature13.json)|Heading and grid of split linked titles and image with text below → real child links, no labels, flexible spans|02|
|S1|Consultation process|sections/Story.tsx|Aceternity [sticky-scroll-reveal](https://ui.aceternity.com/registry/sticky-scroll-reveal.json), [free client use](https://ui.aceternity.com/guides/free-vs-all-access), [terms](https://ui.aceternity.com/licence)|Mapped title/paragraphs and active sticky content → document scroll, GSAP, no nested scroller, fades only on images, mobile stack|01|
|L|Home guides, Resources, blog, topic and list directories|sections/Blocks.tsx, templates/Resources.tsx|S [blog7](https://www.shadcnblocks.com/r/blog7.json)|Centered intro, responsive image, heading, summary and action grid → staggered strip, whole links, no author dots; filters|05|
|R|Article, checklist and policy readers|templates/Resources.tsx|S [blogpost1](https://www.shadcnblocks.com/r/blogpost1.json)|Centered heading/intro, optional byline and wide image, narrower mapped text sections → no fake date/avatar, contents, copy and task variants|05|
|Q|Home questions and FAQ|templates/Resources.tsx|S [faq1](https://www.shadcnblocks.com/r/faq1.json), U accordion|Constrained heading and single collapsible list → preview links, searchable selected answer, fills|04|
|C|Office contacts|sections/Blocks.tsx|S [contact2](https://www.shadcnblocks.com/r/contact2.json)|Stacked contact methods beside second column → portrait instead of second form, unverified methods plain text|04|
|E|Missing pages and empty results|layout/Shell.tsx, templates/Resources.tsx|U empty|Centered header, description and content actions → localized recovery routes|04|
|A|Actions and filters|ui/Actions.tsx, templates, styles/global.css|U button, native-select, input, field, pagination, alert|Inline variants, labeled native fields, page links and status text → larger focus targets, local state and URLs|04|
|T|Task lists|templates/Resources.tsx|U checkbox, progress, field + R|Grouped inputs with indicator, progress track → session-only native controls and reset|04|
|G|Icons|ui/Icon.tsx|[iconsax-reactjs](https://www.npmjs.com/package/iconsax-reactjs) 0.0.8 MIT per installed README, [Iconsax](https://iconsax.io/)|Local React exports, Linear currentColor at 16/20/24/32px, directional mirroring only; no remote web component|01–06|
|Y|Fonts|styles/global.css|[DM Sans](https://fontsource.org/fonts/dm-sans) variable 6.0.1, [IBM Plex Sans Arabic](https://fontsource.org/fonts/ibm-plex-sans-arabic) 6.0.0, OFL|Self-hosted Fontsource; Arabic shaping, no tracking|01–06|

Additional source rows: [consultation](intake-sources.md), [staff](staff-sources.md), [individual media](photos.md). `public/bidayate.svg` is the unmodified kit asset, supplied for this project. No references published.

Research only: [Pellam & Co.](https://www.framer.com/marketplace/templates/pellam-co/) framed photo and process hierarchy, [Westport](https://www.framer.com/marketplace/templates/westport/) single consultation action and bento groupings. [Awwwards scrolling](https://www.awwwards.com/websites/scrolling/) listing (MODE., STELA, Break the frame): vertical reading for text rather than horizontal gallery motion; only the listing was consulted, not the individual sites. No marketplace code. Flowbite requests were blocked and hero2 required access; none used.

Engineering references: [Next layouts](https://nextjs.org/docs/app/getting-started/layouts-and-pages), [locale routing](https://nextjs.org/docs/app/guides/internationalization), [metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), [RTL](https://ui.shadcn.com/docs/rtl), [Lenis](https://github.com/darkroomengineering/lenis), [GSAP React](https://github.com/greensock/react), [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [Playwright](https://playwright.dev/docs/intro). Exact package versions in package-lock.json.

## Public refinement, 2026-12-28

Selection before adaptation. Same S and U terms above. Rechecked the public registry TSX (HTTP 200); S block marketing pages and terms returned 429 this pass, so the license basis remains the previously inspected Free Blocks terms recorded above. `cta48`, `navbar6` and `navbar33` registry requests returned 401: no code used. No purchases or extra motion runtime. Paths below relative to `components/`.

- Actions: U [button](https://ui.shadcn.com/r/styles/new-york-v4/button.json), [Magic UI interactive-hover-button](https://magicui.design/r/interactive-hover-button.json) (MIT, notice below), existing Next [Link](https://nextjs.org/docs/app/api-reference/components/link). `ui/Button.tsx`, `ui/Actions.tsx`, `ui/AnimatedTextLink.tsx`, `styles/public.css`: inline variants, clipped expanding circle and visual copy; adapt to inverse Iconsax swap, single accessible name, wrapping and reduced-motion fallback. Small targets grow on touch.
- Header: N plus Aceternity [resizable-navbar](https://ui.aceternity.com/registry/resizable-navbar.json) (public registry, [free client use](https://ui.aceternity.com/guides/free-vs-all-access)), U [navigation-menu](https://ui.shadcn.com/r/styles/new-york-v4/navigation-menu.json), [sheet](https://ui.shadcn.com/r/styles/new-york-v4/sheet.json). `layout/Header.tsx`, `layout/Overlays.tsx`: sticky parent, compact inner surface, separate links and disclosure actions, mirrored mobile modal. No blur or Motion dependency.
- Breadcrumb B plus U [breadcrumb](https://ui.shadcn.com/r/styles/new-york-v4/breadcrumb.json) and [popover](https://ui.shadcn.com/r/styles/new-york-v4/popover.json). `layout/Breadcrumb.tsx`: ordered ancestor links, home surface, compact overflow for deep paths.
- Home H + U popover, navigation-menu and sheet above; [drawer](https://ui.shadcn.com/r/styles/new-york-v4/drawer.json) inspected for bottom placement, using installed Radix Dialog rather than Vaul. `sections/HeroServicePicker.tsx`: desktop portal with list and image; same list in a modal sheet on small/touch screens.
- Inner heroes: H, I, L, R, C and IN1/IN7 from [intake log](intake-sources.md), `sections/PageHero.tsx`, `templates/`, `consultation/Flow.tsx`: split and immersive media stack on mobile, compact text for readers and functional routes. Body adaptations reuse M, D, S1, R, Q, T and A above, keeping selectors and tasks, stacking related content at small widths.
- Closing: S [feature1](https://www.shadcnblocks.com/r/feature1.json) and [cta36](https://www.shadcnblocks.com/r/cta36.json). `sections/PageCTA.tsx`: image beside text/actions for split, horizontal heading/description/action for invitation and compact, copy first on mobile. No rule, extra badges or stock media.
- Footer: F [footer2](https://www.shadcnblocks.com/r/footer2.json) plus U [accordion](https://ui.shadcn.com/r/styles/new-york-v4/accordion.json). `layout/Shell.tsx`: mapped directory and legal row, desktop columns, mobile disclosures with persistent contact and language access. Compact variant omits directory.

Reference only: Framer [Menu + Drop Down](https://www.framer.com/marketplace/components/mega-drop-down/), [Arrow Fill](https://www.framer.com/marketplace/components/arrow-fill-button/), [Circular Fill](https://www.framer.com/marketplace/components/circular-fill-arrow/), [Slide Link](https://www.framer.com/marketplace/components/slide-link/), [Underline Links](https://www.framer.com/marketplace/components/underline-links/), [Futer](https://www.framer.com/marketplace/components/footer-futer/). Reviewed listings for interaction direction, not code or motion measurements. Awwwards scrolling and Godly directory available; Land-book blocked (403). No gallery assets used. Verification recorded in [refinement notes](refinement.md).

## Homepage hero and footer, 2026-12-28 evening

The hero entries in this section were superseded on 2026-12-29 (see below). The footer and Amiri remain.

Inspected before implementation. Pro or limited items used only as visual reference; no paid code or marketplace vectors copied.

- [Hero 683](https://www.shadcnblocks.com/block/hero683) Pro. Centered heading, sparse hand-drawn marks, loop underline. Screenshot inspected. No registry code.
- [Hero 342](https://www.shadcnblocks.com/block/hero342) Pro. Editorial serif scale and measured line breaks. No inline photos, footnotes or issue bar used.
- [Pomo studio](https://pomo-studio.framer.website/) live. Oversized wordmark, one accent colour, generous space. No template assets.
- [Crosshatch](https://crosshatch.framer.website/) live. Illustration-led studio identity and hover/process states. No artwork copied.
- Magic UI [Highlighter](https://magicui.design/docs/components/highlighter) MIT, wraps [rough-notation](https://github.com/rough-stuff/rough-notation) MIT. Local `HeroHeadline` uses `rough-notation` directly so Motion is not added. Underline only.
- Framer [Hand-Drawn Doodles](https://www.framer.com/marketplace/vectors/hand-drawn-doodles/) Limited licence. Listing inspected; files not downloaded. Hero marks are original SVGs.
- Footer: current F footer2 retained the directory. Stronger licensed alternatives inspected: S [footer7](https://www.shadcnblocks.com/r/footer7.json) registry available but social icons and unused claims omitted; Watermelon [footer-14](https://ui.watermelon.sh/r/footer-14.json) MIT, giant brand lockup and column nav. Adapted lockup only. No newsletter, socials, fake status or invented contacts. S footer30/51/68 Pro, visual listing only.
- Fonts: [Instrument Serif](https://fontsource.org/fonts/instrument-serif) and [Amiri](https://fontsource.org/fonts/amiri), OFL, Fontsource. Emphasized phrase only.

## FOCAAAL homepage hero, 2026-12-29

Replaces the earlier Home hero. Local files: `components/sections/hero/HomeHero.tsx`, `HeroBackdrop.tsx`, `content/cities.ts`, `styles/home-hero.css`.

- Design reference: [FOCAAAL](https://www.framer.com/marketplace/templates/focaaal/), [live demo](https://focal-template.framer.website/) inspected at 1440, 1366, 1024, 390 and 375px. Adapted the full-bleed stage, low title, vertical thumbnail stack with hover label, lower-middle block and numbered list. Rebuilt in Next.js with CSS Grid and GSAP. No Framer code, runtime, iframe or imagery used.
- Image swap: S [hero45](https://www.shadcnblocks.com/r/hero45.json) (free registry, HTTP 200). Only the idea of stacked images crossfading by opacity was borrowed. The local version selects on click, decodes first and uses two layers.
- Chooser: existing `sections/HeroServicePicker.tsx` on Radix Popover and Dialog, with the registered photographs restored. Navigation: existing `layout/Header.tsx`, now one trigger per group with the overview link inside the panel.
- Header: transparent over the Home hero, using `public/bidayate-light.svg` (navy fills changed to white) until scroll restores the white header and original logo.
- Photographs: Pexels originals stored locally. See [photos](photos.md).

## Shared controls, 2026-12-29

Supersedes the native-select, native radio and native checkbox entries in rows A and T and in the intake and staff logs. All control styles live in `styles/controls.css`, loaded by both the public and staff layouts. Paths are relative to `components/`.

Behavior comes from the installed `radix-ui` 1.10.1 (MIT), following the structure and `data-slot` naming of the shadcn/ui `radix-nova` registry (`https://ui.shadcn.com/r/styles/radix-nova/{id}.json`, MIT). Registry files were inspected and adapted by hand. ReactFrame's free components ([MIT](https://reactframe.com/license)) served as visual reference only: no ReactFrame code was copied, because those components depend on Motion and use spring and ripple effects this project excludes.

| Component | Behavior source | Visual reference | Local file | Variants | Routes |
|---|---|---|---|---|---|
| Radio group | [radio-group](https://ui.shadcn.com/docs/components/radix/radio-group) | [ReactFrame radio](https://reactframe.com/components/radio-button) | ui/Choice.tsx | card, row | /consultation/, services, checklists, study articles |
| Checkbox | [checkbox](https://ui.shadcn.com/docs/components/radix/checkbox) | [ReactFrame checkbox group](https://reactframe.com/components/checkbox-group) | ui/Choice.tsx | row, card, group | /consultation/, checklists |
| Progress | [progress](https://ui.shadcn.com/docs/components/radix/progress) | existing design | ui/Choice.tsx | meter, steps | /consultation/, checklists |
| Select | [select](https://ui.shadcn.com/docs/components/radix/select), [sheet](https://ui.shadcn.com/docs/components/radix/sheet) | [ReactFrame select](https://reactframe.com/components/select) | ui/Select.tsx | popover, mobile sheet | consultation, blog, checklists, FAQ, staff |
| Combobox | [popover](https://ui.shadcn.com/docs/components/radix/popover) with a local ARIA combobox | [combobox](https://ui.shadcn.com/docs/components/radix/combobox) | ui/Combobox.tsx, consultation/CountrySelect.tsx | single, pinned first option | /consultation/ |
| Date picker | [calendar](https://ui.shadcn.com/docs/components/radix/calendar) + popover, `react-day-picker` 10 (MIT) | [date-picker](https://ui.shadcn.com/docs/components/radix/date-picker) | ui/DatePicker.tsx | single | /admin/submissions/ |
| Language switcher | local disclosure of real links | [ReactFrame language switcher](https://reactframe.com/components/language-switcher), [dropdown-menu](https://ui.shadcn.com/docs/components/radix/dropdown-menu) | layout/LanguageSwitcher.tsx | header, footer, drawer | all public |
| Button, IconButton, Trigger | [button](https://ui.shadcn.com/docs/components/radix/button) | [ReactFrame button](https://reactframe.com/components/button), [Arrow Fill](https://www.framer.com/marketplace/components/arrow-fill-button/) | ui/Button.tsx | primary, inverse, secondary, tertiary, ghost, text, destructive, danger, icon | all |
| Fields | [field](https://ui.shadcn.com/docs/components/radix/field), [input](https://ui.shadcn.com/docs/components/radix/input), [textarea](https://ui.shadcn.com/docs/components/radix/textarea), [input-group](https://ui.shadcn.com/docs/components/radix/input-group), [label](https://ui.shadcn.com/docs/components/radix/label) | same | ui/Field.tsx | text, email, phone, search, textarea, read-only | consultation, services, filters, staff |
| Links | Next Link, native anchor | existing design | ui/AnimatedTextLink.tsx | default, emphasis, row, anchor, skip | all |
| Accordion, dialog, alert dialog, sheet | [accordion](https://ui.shadcn.com/docs/components/radix/accordion), [dialog](https://ui.shadcn.com/docs/components/radix/dialog), [alert-dialog](https://ui.shadcn.com/docs/components/radix/alert-dialog), sheet | same | ui/Surfaces.tsx, layout/Header.tsx | FAQ, footer, modal, confirm, side sheet | home, FAQ, footer, staff |
| Notice, pagination | [alert](https://ui.shadcn.com/docs/components/radix/alert), [pagination](https://ui.shadcn.com/docs/components/radix/pagination) | same | ui/Notice.tsx | success, error; numbered pages | consultation, staff, blog |

Deviations and gaps:
- The shadcn combobox requires Base UI and command requires cmdk. The local combobox stays on Radix Popover to avoid a second primitive family.
- The `date-picker` registry JSON returned 404. It is composed from popover and calendar, as shadcn documents.
- The language switcher keeps real links in a disclosure so the same component works inline in the drawer and preserves link semantics. It borrows the dropdown-menu radio look and arrow-key movement.
- Iconsax has no frameless tick or cross. `ui/Icon.tsx` reuses the inner strokes of the Iconsax tick and close icons.
- Switch, tabs, slider, toast, tooltip, password visibility, phone prefix and mixed checkbox state have no existing use, so none were added.

Reviewed exceptions to the raw-element scan (`tests/controls.test.ts`): logo links in `layout/Header.tsx` and `admin/Workspace.tsx`, breadcrumb links, language links, and whole-card links in `sections/Blocks.tsx` and `sections/hero/HomeHero.tsx`.

## Header mega menu and form guidance, 2026-12-29

Supersedes the earlier three-column header dropdowns, header chevrons and the transparent header over the Home hero. The white header again sits above the hero.

- Reference only: Framer [FeMegaNav](https://framer.com/m/FeMegaNav-XijVzn.js@DHS9c1beKlL8xBaYHELv). The published module was inspected for composition and timing: one expanding white surface, a large link list beside a single landscape photograph, 180 ms closing grace, 400 ms expansion with `cubic-bezier(0.22, 1, 0.36, 1)`, 320 ms content fade, 500 ms photograph dissolve, 1000 ms category dissolve after 100 ms, and a mobile accordion with plus/minus markers above a horizontal card strip. No licence was stated in the module, so the implementation is original and no Framer code, catalog, imagery or logo is used. The gradient, animated underline and drag carousel were left out.
- Local files: `components/layout/Header.tsx`, `components/layout/MegaMenu.tsx`, `content/navigation.ts`, `messages/navigation.ts`, `lib/motion.ts`, `styles/public.css`. Disclosure behavior stays on the existing local `Trigger` and overlay state.
- The desktop row needs about 1020 px in French, so the drawer remains below 1280 px.
- Photographs come from the existing [photo register](photos.md).
- Forms: `FormField`, `FieldLabel`, `FieldDescription`, `FieldError` and `FieldGroup` in `components/ui/Field.tsx` follow the [shadcn/ui Field](https://ui.shadcn.com/docs/components/radix/field) structure (MIT). See [forms](forms.md).

## Home FAQ and blog rail, 2026-12-29

Supersedes the Home preview links in row Q and the Home guides in row L.

- FAQ: Facade [faq-section](https://facadeui.com/components/faq-section) ([MIT](https://github.com/marcoschulz7/facade-ui)). Kept the 5/7 split, the rounded call-to-action card, separate rounded rows, the first answer open and the plus that turns into a cross. Rebuilt on the shared Radix accordion and Button in `sections/FaqSection.tsx`. The eyebrow, contact details, JSON-LD and Motion dependency were left out. The card leads to /faq/ and follows the list on small screens. The same row style applies on /faq/ and service pages.
- Blog rail: S [gallery6](https://www.shadcnblocks.com/r/gallery6.json). Kept the heading with a link beneath, arrows opposite, a full-bleed track of 3:2 cards with a "read" cue, and arrows that wrap at either end. `sections/BlogRail.tsx` uses native scroll snapping instead of Embla, with RTL support and a progress bar.

## Consultation form, answer summary and footer, 2026-12-29

Supersedes the earlier footer entries (row F, the mobile footer accordion and the large wordmark) and the earlier review layout. The four steps, validation and stored fields in `lib/intake.ts` are unchanged. All three sources were visual references; the implementation is local.

- Form: [ReactFrame multi-step form](https://reactframe.com/components/multi-step-form) ([MIT](https://reactframe.com/license)). Borrowed the side rail with checks and short hints, the progress bar on smaller screens, choice cards and the success tick. Lists of up to five answers use the new `tile` variant of `RadioGroup`; language, destination and longer lists stay dropdowns. Local files: `components/consultation/`, `components/ui/Choice.tsx`, `messages/wizard.ts`.
- Summary: [goodui multi-step form](https://goodui.dev/components/core/multi-step-form) (MIT). Borrowed one card per step with label and value rows. `lib/summary.ts` orders answers as the form asks them and `components/ui/Summary.tsx` renders them on the review step and in `app/admin/submissions/[id]/page.tsx`.
- Footer: [Tailark Mist footer two](https://github.com/tailark/blocks/blob/main/registry/bases/radix/mist/blocks/footer/two.tsx) ([MIT](https://github.com/tailark/blocks/blob/main/LICENCE.md)). Borrowed the 2/5 brand and 3/5 three-column split above a divided legal row, with the two-column mobile grid of Dusk footer one. Local files: `components/layout/Shell.tsx`, `styles/editorial.css`.
- Screenshots: `docs/form-footer/`, produced by `tests/capture-form-footer.mjs`.

## Home destinations, floating header and links, 2026-12-29

- Destinations: visual reference only, [rayso.studio Bento Photo Tiles](https://www.rayso.studio/components/bento-photo-tiles) and [Beste UI travel19](https://beste.dev/block/travel19). Borrowed one large tile beside smaller ones, a gradient scrim and a round arrow. Local implementation in `components/sections/PlacesSection.tsx`; tiles are configured under `showcase` in `content/destinations.ts` and use the `TileLink` adapter in `components/ui/Actions.tsx`. Only confirmed destinations appear.
- The header surface floats with rounded corners after scrolling. The container now reaches 1520 px.
- Standalone links in page content use a deeper sky (`--link`) without underlines. Header, footer and staff links are unchanged.
- The sample-details button was removed from the consultation form.
- Screenshots: `docs/places-header/`.

## Home about section, arrow flight and hero expansion, 2026-12-29

- About: visual reference, [Beste UI about69](https://beste.dev/block/about69) (free). Kept the two-column heading, one wide photograph and three principles. Hairlines, numbering and the eyebrow were left out. Local implementation in `components/sections/AboutSection.tsx`.
- Links on navy surfaces are white. `--link` is `#0a6dbd`, at least 4.5:1 on white, mist and tint. Thin divider lines were removed from the footer and the answer summary.
- Button and tile arrows leave along their own axis and return from the opposite side (`arrow-flight` in `styles/controls.css`).
- `components/sections/hero/HeroExpand.tsx` opens the hero photograph to the full viewport on scroll. Desktop holds the hero briefly; smaller screens expand without holding. Reduced motion and no-script visits keep the static card.
- The floating header has equal padding on all four sides.
- Screenshots: `docs/about-hero/`, produced by `tests/capture-about-hero.mjs`.

## Inner pages, header shadow and footer, 2026-12-29

Supersedes the earlier inner-page heroes, closing variants and footer. Home content is unchanged. All sources were visual references; the implementation is local (`components/sections/inner/`, `styles/pages.css`, `styles/footer.css`).

- Every inner page uses one split hero and the Home closing design. The consultation form, its receipt and the 404 page keep their own next step.
- Destinations, How it works, About, the service dial, the blog preview and FAQ are reused from Home.
- Category showcase: [Beste UI feature1](https://beste.dev/block/feature1) and [usecase7](https://beste.dev/block/usecase7) (free). Accordion rows beside a photograph that changes with the open row.
- Contact: [shadcn-studio contact-us-page-01](https://21st.dev/@clevision/components/shadcn-studio-contact-us-page-01) (MIT). Office details as separate cards.
- Footer: [scrollxui Footer with Suite](https://21st.dev/@scrollxui/components/footer-with-suite) (MIT). Navigation on one side and contact details on the other.
- The scrolled header and its dropdowns carry a soft shadow.
- The logo is always entirely white on navy. Clicking it opens the top of Home.
- The footer is back on the light mist surface. The container reaches 1920 px with 32–40 px side margins on desktop.
- Text and blocks below the fold enter in a stagger on scroll (`components/sections/ScrollReveal.tsx`).

## MIT notices

Copyright (c) 2026 Schulz Media, Marco Schulz  
Copyright (c) 2023 shadcn  
Copyright (c) Magic UI

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
