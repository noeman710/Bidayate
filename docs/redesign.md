# Home hero, grid and interactions

## Layout

- Reference: "Greenset" hero by Hafizdzaki ([Contra](https://contra.com/p/vMZgoNl2-greenset-uiux-design-for-a-sustainability-movement)). No screenshot came with the brief, so the public Greenset design named in `Bidayate-Cursor-Microinteractions.md` was used.
- Grid: `components/layout/Grid.tsx` and tokens in `styles/public.css`. Desktop 12 columns, 24px gutter, 1248px maximum. Tablet (below 1024px) 8 columns, 20px gutter, 32px margins. Mobile (below 768px) 4 columns, 16px gutter, 16px margins.
- Overlay: in `npm run dev`, add `?grid=1` or press Alt+G. It is excluded from production builds.
- Hero content and photographs: `content/hero.ts`. The right card accepts a `testimonial` variant once a verified one exists.
- Where the two briefs differed on motion, the microinteractions brief was followed: the CTA and cards do not animate in, and the sky fill grows from the arrow circle.

## Interaction inventory

All timings live in `lib/motion.ts` and reach CSS as `--t-*` and `--ease-*`.

| Control | Where | Action | Before | Now |
| --- | --- | --- | --- | --- |
| `Button` | Everywhere | Navigate or act | Press scaled the hit target; two arrow glyphs; pending disabled the button and dropped focus | Fixed hit target, inner press surface, one arrow, inverse fill variant, stable pending width |
| `AnimatedTextLink` | Header, pages, footer | Navigate | Rolling duplicate labels and moving underlines | Quiet 150ms tint, 44px targets |
| Header menus | Desktop header | Open a panel | Opened instantly; panels unmounted; header changed on scroll | 300ms intent, 180ms grace, diagonal corridor, pinning, Escape suppression, stable height |
| Drawer | Below 1280px | Navigate | Drill-in panel with a Back button | Full-row accordions, focus contained, scroll restored |
| `Languages` | Header, drawer, footer | Switch locale | Hidden native select; carried every query key | Disclosure panel with check; only public query keys carried |
| `Select` | Consultation, filters | Choose one option | Native selects | Radix select that opens on click and commits on release |
| `CountrySelect` | Consultation | Search and choose | No clear control | Clear button, distinct keyboard highlight |
| Choices and consent | Services, checklists, form | Pick or agree | Native marks | Styled native inputs, press and hover tint, revealed mark |
| `Flow` | Consultation | Move through steps and submit | Any edit cleared an error, even an invalid one; status inside the button | Errors clear when fixed, segmented progress, directional steps, external status, delayed spinner |
| `Answers`, footer groups | FAQ, mobile footer | Expand | No shared expand timing | 240ms open, 180ms close, measured height |
| `Filters` | Blog, FAQ, checklists | Filter results | Remounted on each result | Keeps focus, announces the count |
| `Tasks` | Checklists | Track progress | Native progress bar | Animated bar with announced count |
| `Share` | Checklists, articles | Copy link | Permanent status beside the button; bare URL on failure | Two-second in-place feedback; labelled fallback field |
| Linked cards | Home, listings | Navigate | Scroll tween on the closing image | Only the clipped photo scales to 1.025 |
| `Breadcrumb` | Inner pages | Navigate up | — | Shared panel timing and focus ring |

## Evidence

`docs/redesign/before` and `docs/redesign/after` hold matching screenshots, measured left edges (`edges.json`) and recordings. Regenerate the after set with `node tests/capture.mjs` while `npm run dev` runs. The red dot in recordings marks the pointer and is not part of the site.
