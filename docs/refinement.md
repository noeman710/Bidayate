# Bidayate public interface · 28 December 2026

[Local preview](http://localhost:3000/) · [Route registry](../bidayate-kit/routes.json) · [Source and licensing notes](ui-sources.md) · [Photography](photos.md) · [Demo and staff notes](qa.md)

English is unprefixed. Arabic (`/ar/`, RTL), French (`/fr/`) and Spanish (`/es/`) use the same registry and service identifiers. The existing bilingual mark, photography, intake model and staff area remain in place. The homepage hero now follows the FOCAAAL direction with sans-serif type; Amiri remains in the footer. No paid source code.

## What to try

- Open **What do you need help with?** on Home. Hover or focus changes the desktop preview without navigating. Select a link to go directly to the relevant page. The first five options share IDs and wording with the tiles; the sixth opens the consultation with “I’m not sure yet” selected. Touch, narrow and short viewports use a scrollable modal sheet.
- Move between the chooser and a header disclosure. Only one panel can own the interaction. Escape restores trigger focus; pointer dismissal doesn't pull focus away from the new target. Scrolling past the desktop trigger dismisses its panel. The sticky header compacts after 84px and expands below 54px.
- Follow Family reunification as a relative, or choose an admission stage on Student visa. Both the in-page consultation and the closing invitation use the current choice. Business creation skips visa and destination questions. A successful submission clears the draft; the tab retains just a checklist ID if available, otherwise a success flag. An empty tab does not claim a submission.
- Test a deep breadcrumb on mobile and expand the footer directory. The home link and nearest parent are accessible without the overflow menu. Language controls remain available on the compact footer. The seven button variants and three sizes share one component; text links wrap in sky blue on hover and focus. Reduced motion disables rolling and animated scrolling.

## Template coverage

All numbers refer to the registry. [Closing rules](../content/closing.ts) select the invitation, destination, service and next link. Functional pages use their own task controls in place of a promotional block.

- **1 Home:** full-bleed photographic homepage hero with city switcher, picker and three category links, featured paths, Spain, process, team, guides and FAQ. Split closing with consultation and contact. Other page heroes are unchanged.
- **2–5 Services, Immigration and visas, Administrative assistance, Business and digital services:** split introductions, linked directories and category-specific next steps.
- **6–10 Family reunification, Student visa, Work visa, Entrepreneur visa, Residence permits:** split service pages with a decision, relevant guidance, preparation, related links, FAQ and invitation.
- **11–16 Document preparation, Appointment assistance, Application follow-up, Business creation, Administrative digitalization, Digital solutions:** the same service structure with task-specific questions and intake context.
- **17–18 Destinations and Spain:** wide photography, links to supported paths, Spain-specific handoff.
- **19–25 Resources, Blog, Topic, Article, Document checklists, Preparation list and FAQ:** minimal or article introductions, search or reading controls as appropriate, compact closings. Article dates only appear when a real timestamp is present.
- **26–27 About and Contact:** wide team introduction and split contact page. Phone, WhatsApp, email, precise address, directions and hours still require confirmation. Footer shortcuts go to Contact, not invented external destinations.
- **28–32 Consultation, Confirmation, Privacy, Terms and Page not found:** functional introductions, task-specific closing actions and compact footers. Direct and unknown error URLs serve localized recovery HTML with HTTP 404. The proxy uses a locale segment internally for English as well, avoiding Next's reserved production `/404` renderer.

## Visual record

Six [before images](refinement/before/) and 52 [updated images](refinement/) at 1440 and 360 CSS pixels. Selected comparisons:

- Home [before](refinement/before/home-1440.jpg) → [after](refinement/home-1440.jpg); Arabic [before](refinement/before/arabic-360.jpg) → [after](refinement/arabic-home-360.jpg).
- [Open picker](refinement/picker-open-1440.jpg), [Study preview](refinement/picker-study-1440.jpg), [magnified keyboard focus](refinement/picker-magnified-1440.jpg), [mobile sheet](refinement/picker-open-360.jpg), [RTL desktop](refinement/arabic-picker-1440.jpg), [RTL sheet](refinement/arabic-picker-360.jpg).
- [Link at rest](refinement/link-rest-1440.jpg), [transition paused at 44 ms](refinement/link-mid-1440.jpg), [keyboard focus](refinement/link-focus-1440.jpg), [primary hover](refinement/primary-hover-1440.jpg), [compact header](refinement/sticky-1440.jpg), [Services menu](refinement/services-menu-1440.jpg), [mobile navigation](refinement/services-menu-360.jpg).
- Family [before](refinement/before/family-360.jpg) → [after](refinement/family-360.jpg), [Arabic family](refinement/arabic-family-360.jpg), [Services](refinement/services-1440.jpg), [Spain](refinement/spain-1440.jpg), [Resources](refinement/resources-1440.jpg), [Article](refinement/article-1440.jpg), [Contact](refinement/contact-1440.jpg), [Arabic intake](refinement/arabic-consultation-360.jpg).
- [Split closing](refinement/split-1440.jpg), [family invitation](refinement/family-invitation-1440.jpg), [business invitation](refinement/business-360.jpg), [compact closing](refinement/compact-360.jpg), [desktop footer](refinement/footer-1440.jpg), [RTL footer](refinement/arabic-footer-1440.jpg), [expanded mobile directory](refinement/footer-expanded-360.jpg), [compact footer](refinement/compact-footer-360.jpg).

With the dev server on port 3000, `node tests/capture.mjs` regenerates the updated images and [Playwright trace](refinement/picker-trace.zip) without submitting forms. Open the trace locally with `npx playwright show-trace docs/refinement/picker-trace.zip`.

## Verification

- `npm run lint`, `npm run typecheck` and `npm run build` passed. `npm test`: 6/6 passed. `npm run e2e`: 24/24 passed, including the intake, public and staff regression suites.
- `npm run routes`: 132 HTML checks passed, including an unknown path per locale, with status, language and direction assertions.
- Homepage hero checked at 1440, 1366×768, 1024, 768, 390 and 375 in English, with Arabic, French and Spanish desktop renders, picker preview, keyboard focus, mobile sheet and reduced motion.
- [Refinement tests](../tests/refinement.spec.ts): all 24 picker paths; pointer, keyboard and Arabic touch journeys; sticky navigation, focus restoration, language switching, intake prefill, reduced motion and landscape. The layout test visits 32 examples in four languages at 1920, 1440, 1280, 1024, 768, 430, 390 and 360px (1,024 combinations). It checks overflow, heading, header, footer, breadcrumb and closing counts, local fragments, linked page paths and browser errors.
- Browser tests use local Chromium, an isolated production server on port 3100 and a separate demo database. The 720 × 480 CSS viewport models 200% reflow on a 1440 × 960 display. A separate Chromium 2× visual magnification check tabs to the last picker item. These are emulations, not physical-device, native browser zoom or screen-reader certification.
- This remains a local demo. Use fictional data only. No deployment, external delivery or live office services were tested.

## FOCAAAL hero, 2026-12-29

`npm run lint`, `npm run typecheck` and `npm run build` passed. `npm test`: 6/6. `npm run e2e`: 33/33, including [hero tests](../tests/hero.spec.ts) for layout in four locales, city switching, slow and failed images, chooser independence and navigation. Screenshots are in [docs/hero/focaaal](hero/focaaal).
