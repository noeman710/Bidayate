# Connecting a backend

The site already works end to end with a local sample: a SQLite file with fictional data and simulated sign-in. Everything it needs from a real backend is one TypeScript interface.

## The three steps

1. Read `Backend` in `lib/backend/types.ts`. Every method is async and documented.
2. Write your version, for example `lib/backend/postgres.ts`, that exports an object of type `Backend`. `lib/backend/local.ts` is a complete working example.
3. Export it from `lib/backend/index.ts`:

```ts
import { postgresBackend } from "./postgres";
import type { Backend } from "./types";

export const backend: Backend = postgresBackend;
```

No page, component or action imports a database directly, so nothing else changes. When it works, delete `local.ts`.

## Who calls what

| Part of the site | Calls |
|---|---|
| Public pages, `proxy.ts`, `app/sitemap.ts` | `posts.published()` |
| `POST /api/consultation/` | `submissions.add()` |
| Staff inbox | `submissions.list()`, `submissions.mark()` |
| Staff blog | `posts.all()`, `posts.save()`, `posts.remove()` |
| Staff administrators | `staff.list()`, `staff.invite()`, `staff.remove()` |
| Sign-in, sign-out, recovery (`app/admin/auth.ts`, `app/admin/actions.ts`) | `access.*` |

`posts.published()` runs on every public request, so cache it.

## The consultation request

`POST /api/consultation/` with `Content-Type: application/json`:

```json
{ "id": "a UUID created in the browser", "fields": { "name": "…", "purpose": "7", "language": "ar" } }
```

| Status | Meaning |
|---|---|
| 200 `{ "ok": true }` | Stored. The visitor sees the receipt only after this |
| 400, 413, 415 | Malformed, too large (over 16 KB) or not JSON |
| 422 | An answer is missing or invalid |
| 503 | Could not be stored. The visitor keeps the draft and can retry with the same `id` |

- The server validates with the same rules as the form: `submission`, `validate()` and `project()` in `lib/intake.ts`. `project()` keeps only the answers that belong to the chosen path.
- The field names are the keys in `lib/intake.ts`. `purpose` holds a service id as text (`purposeOf("study")` is `"7"`), or the id of an offer without its own page, such as `"tourist"`. `destination`, `nationality` and `residence` hold a country key from `content/destinations.ts`.
- `submissions.add()` must accept the same `id` twice without storing it twice.
- Send office notifications (email, WhatsApp, a spreadsheet) from the route handler, after `add()` succeeds.

## Staff sign-in

Sign-in is simulated: the login page lists the accounts and asks for no password. While `simulatedAccess` is `true`, the staff area opens on localhost only.

Before setting it to `false`:

- Replace the account list in `components/admin/Access.tsx` and `accessAction` in `app/admin/actions.ts` with real credentials and recovery emails.
- Keep `requireStaff()` in `app/admin/auth.ts` as the single guard. Every staff page and action already calls it.

There are two roles: `editor` (requests and blog) and `super` (also manages administrators).

## Articles

`content/posts.ts` provides the first six articles in four languages. The local backend merges staff edits over them. Import them into your database once, then stop reading that file. The four articles in `content/drafts.ts` are unpublished because they need checking against official sources.

An article body is plain text. A blank line starts a new section, and the first line of each section is its heading.

## Environment

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public address, used in canonical links, social images and the sitemap |
| `SITE_INDEXABLE` | `true` lets search engines in. Anything else keeps the site out |
| `BIDAYATE_DEMO_DB` | Path of the local sample database |

## Before launch

- [ ] Real backend, sign-in, backups and data retention
- [ ] Rate limiting and spam protection on `POST /api/consultation/`
- [ ] Office notifications for new requests
- [ ] Phone, WhatsApp, email, street address and opening hours. They were never supplied, so the site does not show them
- [ ] Legal review of the privacy policy and terms (`messages/`), including nationality and country of residence, which the form asks for
- [ ] Review of the Arabic, French and Spanish text and of the published articles
- [ ] Confirm the Home hero picture: it is AI-generated (see [credits](credits.md))
- [ ] `NEXT_PUBLIC_SITE_URL` and `SITE_INDEXABLE=true`
