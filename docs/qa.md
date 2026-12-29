# Bidayate local demo and verification

Verified on 2026-12-28 with Node 26.14.0, Next.js 16.5.3 and Playwright Chromium. Use a Node runtime with `node:sqlite` available. With the supplied lockfile, run `npm ci` for a fresh checkout, then `npm run dev`. Open [Home](http://localhost:3000/) or [staff sign-in](http://localhost:3000/admin/login/). Public paths are unprefixed for English, then `/ar/`, `/fr/` and `/es/`. The staff UI is separate, English-only and not in public navigation.

## Incident

The original server and browser logs reported `./app/admin/layout.tsx:4:1` and `Module not found: Can't resolve './staff.css'` alongside `GET / 500`. The last requests in that session returned 200 after recompilation. The file existed but was empty at inspection. It now contains the scoped staff layout, forms, records and dialog styles. No need to remove the import, change the access form, or bypass the public locale resolver or proxy. A production build compiles the staff and public layouts together.

## Coverage

- Latest [public refinement and captures](refinement.md): lint, TypeScript and production build passed. All 6 unit tests and all 24 Playwright tests passed, including sticky release and reduced motion.
- `npm run routes` while dev is running: 132 checks, zero failures. All 32 [manifest examples](../bidayate-kit/routes.json) in each language plus a genuine missing path per locale. Checks include HTML `lang`, direction and HTTP status. The explicit `/404/` and genuine unknown paths both return localized recovery HTML with status 404.
- The live sitemap contained 44 URLs per language (176 total). All returned HTML with a heading and expected document language and direction. Twelve additional unknown article, category and checklist URLs returned 404. These checks overlap the manifest checks.
- All nine staff URL patterns were exercised. Signed-out visitors can open the three access pages; protected paths redirect to login. The editor has submissions and blog, the super admin also has account management. Simulated recovery, filtered inbox, read state, Arabic draft/preview/publish/unpublish/delete, denied editor access to Admins, invitation, duplicate feedback, removal and last-super-admin protection are covered in [staff tests](../tests/staff.spec.ts).
- Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. For browser checks install Chromium once with `npx playwright install chromium --only-shell`, then run `npm run e2e` after building. Playwright starts a separate local production server on port 3100 with its own SQLite file in `.next/cache`. Do not point the tests at a shared store.
- [Intake tests](../tests/intake.spec.ts) and [public journeys](../tests/public.spec.ts) cover family helper through to the inbox, switching to Arabic, Privacy and Edit, retry, business field cleanup, clean checklist sharing, student admission, navigation, blog Back and FAQ. [Responsive checks](../tests/layout.spec.ts) verify page headings, visible image decoding, browser errors and horizontal overflow. `CAPTURE_QA=1 npm run e2e -- tests/layout.spec.ts` regenerates the [52 viewport captures](qa/). These are Chromium checks, not physical-device or assistive-technology certification.

Selected captures: [desktop Home](qa/home-1440.jpg), [mobile Arabic Home](qa/arabic-home-360.jpg), [Arabic consultation](qa/arabic-form-390.jpg), [French service](qa/fr-service-360.jpg), [Spanish service](qa/es-service-360.jpg), [desktop inbox](qa/inbox-1440.jpg), [mobile inbox](qa/inbox-360.jpg).

## Boundaries and handoff

Use fictional data only. Demo changes persist across restarts in `.next/cache/bidayate/preview.sqlite` until that cache is cleared or a super admin confirms **Reset demo data**. Reset discards edits, submissions and invitations and ends sessions. Form drafts and checklist progress are tab-session data. Login, resets, invitations and publication are local simulations. No messages, bookings, uploads, production integrations or deployments are involved.

Before launch, confirm contact details, opening hours, directions, legal copy, immigration guidance, photography rights and translations. Replace demo authentication, review server validation and rate limits, define retention and backups, and configure private Sheets access, notifications, production hosting, canonical origin, indexing and analytics consent. Income collection remains disabled pending approval.

Sources and adaptation notes: [public UI](ui-sources.md), [staff](staff-sources.md), [intake](intake-sources.md), [photography](photos.md).
