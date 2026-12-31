# Backend guide

For the developer who connects the real backend. The website and the staff panel are finished on the front end. Everything runs today on a local sample: a SQLite file with fictional data and a sign-in without passwords.

> **Do not put the site online with the sample backend.** Its staff area has no password. It is limited to `localhost` by reading the request's `Host` header, which a visitor can fake. It also writes to disk, which many hosts do not allow. Connect real storage and sign-in first (steps 1 to 3 below).

## Contents

1. [What works and what is missing](#what-works-and-what-is-missing)
2. [How the code is organised](#how-the-code-is-organised)
3. [Connecting your backend](#connecting-your-backend)
4. [Suggested tables](#suggested-tables)
5. [The consultation request](#the-consultation-request)
6. [The staff panel, screen by screen](#the-staff-panel-screen-by-screen)
7. [Sign-in, passwords and invitations](#sign-in-passwords-and-invitations)
8. [Articles](#articles)
9. [One language in, four languages out](#one-language-in-four-languages-out)
10. [Services and keys to set up](#services-and-keys-to-set-up)
11. [Environment](#environment)
12. [Tests](#tests)
13. [Before launch](#before-launch)

## What works and what is missing

| Part                                              | Today                                                               | Your work                                                    |
| ------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------ |
| Public pages                                      | Finished. Content comes from files in `content/` and `messages/`    | Nothing, except articles                                     |
| Consultation form                                 | Validated and stored in the sample                                  | Store it, notify the office, limit abuse                     |
| Requests: list, detail, new or read               | Stored in the sample                                                | Store it                                                     |
| Requests: contacted, in progress, done, and notes | Browser memory only                                                 | New functions                                                |
| Articles, cover photos                            | Stored in the sample                                                | Store them, keep photos as files                             |
| Translation                                       | Articles: DeepL, once `DEEPL_API_KEY` is set                        | Add the key. Reuse it for questions, checklists and settings |
| Questions, checklists, settings                   | Browser memory only; the website does not change                    | New functions, and make the website read them                |
| Administrators: list, invite, remove              | Stored in the sample; no email is sent                              | Store them, send the email                                   |
| Sign-in, reset, invitation                        | The email address is looked up; passwords are never sent or checked | All of it                                                    |

Suggested order: 1. requests, 2. articles, 3. sign-in, then go live. 4. request steps and notes, 5. questions, checklists and settings.

## How the code is organised

```text
Public page ──────────────┐
proxy.ts, sitemap.ts ─────┤
POST /api/consultation/ ──┼──► lib/backend/index.ts ──► your backend
Staff page ───────────────┤        (type `Backend`)
Server action ────────────┘
```

| File                                    | Role                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------- |
| `lib/backend/types.ts`                  | The contract: records and every function, documented                      |
| `lib/backend/index.ts`                  | The one line that chooses the backend                                     |
| `lib/backend/local.ts`, `samples.ts`    | The sample. A working example of every function                           |
| `app/admin/auth.ts`                     | Cookies, session lifetimes and `requireStaff()`, the single guard         |
| `app/admin/actions.ts`                  | Every change staff can make, as server actions                            |
| `app/api/consultation/route.ts`         | Receives the public form                                                  |
| `lib/intake.ts`                         | Fields and validation of the form, shared by browser and server           |
| `lib/article-rules.ts`                  | Rules of an article, shared by the editor, the server and the public page |
| `lib/admin/data.ts`, `types.ts`         | Turns stored records into what each staff screen shows                    |
| `components/admin/preview.ts`           | Browser memory that stands in for a backend on unfinished screens         |
| `content/staff.ts`, `messages/staff.ts` | Addresses, menu, limits and text of the panel                             |

No page or component imports a database. This is Next.js 16: read `node_modules/next/dist/docs/` before using a Next.js API, because some differ from earlier versions. `proxy.ts` is what used to be called middleware.

## Connecting your backend

1. Write, for example, `lib/backend/postgres.ts`, exporting an object of type `Backend`. TypeScript lists what is missing.
2. Export it from `lib/backend/index.ts`:

```ts
import { postgresBackend } from "./postgres";
import type { Backend } from "./types";

export const backend: Backend = postgresBackend;
```

3. Set `simulatedAccess: false` only when passwords are really checked. It opens the staff area beyond localhost.
4. Leave out `reset`. The "Reset local data" button then disappears.
5. Delete `local.ts` and `samples.ts`. `tests/backend.test.ts` tests the sample, so point it at your backend or replace it.

### What each function must guarantee

| Function                                 | Called by                                                        | Rules                                                                                                                                                                                                           |
| ---------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `posts.published()`                      | Blog, home page, `sitemap.ts`, and `proxy.ts` for blog addresses | Runs on public visits: cache it, and clear the cache when an article changes                                                                                                                                    |
| `posts.all()`, `posts.get(id)`           | Panel                                                            | Drafts included                                                                                                                                                                                                 |
| `posts.save(post, create)`               | Article editor                                                   | `"missing"` when the id does not exist, or already exists while creating. `"duplicate"` when that slug is taken in the same language. Set `updatedAt` on saving and `publishedAt` on the first publication only |
| `posts.remove(id)`                       | Article editor                                                   | One language. The action calls it for each version                                                                                                                                                              |
| `posts.translate(id)`                    | Article editor, optional                                         | See [below](#one-language-in-four-languages-out)                                                                                                                                                                |
| `submissions.list()`, `get(id)`          | Overview, requests, notification bell                            | Newest first                                                                                                                                                                                                    |
| `submissions.add(id, fields)`            | Public form                                                      | The same `id` twice must be stored once. Throw when it was not stored                                                                                                                                           |
| `submissions.mark(id, unread)`           | Request steps                                                    | `false` when the id does not exist                                                                                                                                                                              |
| `staff.list()`                           | Administrators, sign-in                                          |                                                                                                                                                                                                                 |
| `staff.invite(email, role)`              | Administrators                                                   | Creates a `pending` account. `false` when the address exists, ignoring capitals                                                                                                                                 |
| `staff.remove(id)`                       | Administrators                                                   | `false` for the last active super administrator. Must also end that person's sessions                                                                                                                           |
| `access.issue(accountId, kind, seconds)` | Sign-in, reset                                                   | Returns a random token, or `null` for a pending account. Store only a hash of it                                                                                                                                |
| `access.session(token)`                  | Every staff page                                                 | `null` when it is unknown or expired                                                                                                                                                                            |
| `access.revoke(token)`                   | Sign-out                                                         |                                                                                                                                                                                                                 |
| `access.completeRecovery(token)`         | Reset page                                                       | Ends every session of the account. Works once                                                                                                                                                                   |

The panel's frame calls `submissions.list()` and `posts.all()` for its counters. With many records, add lighter functions for the counters and paging for the lists.

## Suggested tables

A starting point for PostgreSQL. Rename freely: only the TypeScript types matter to the site.

```sql
create table staff (
  id uuid primary key,
  email text not null,                  -- unique without capitals, see below
  role text not null check (role in ('editor', 'super')),
  pending boolean not null default true,
  password_hash text                    -- empty until the invitation is accepted
);
create unique index staff_email on staff (lower(email));

create table tickets (                  -- sessions, reset links, invitations
  token_hash text primary key,
  staff_id uuid not null references staff on delete cascade,
  kind text not null check (kind in ('session', 'recovery', 'invitation')),
  expires_at timestamptz not null
);

create table submissions (
  id uuid primary key,                  -- made in the visitor's browser
  created timestamptz not null default now(),
  step text not null default 'new',     -- requestSteps in content/staff.ts; unread = (step = 'new')
  fields jsonb not null
);
create table submission_notes (
  id uuid primary key,
  submission_id uuid not null references submissions on delete cascade,
  staff_id uuid references staff on delete set null,
  text text not null,
  created timestamptz not null default now()
);

create table posts (                    -- one row per language
  id text primary key,                  -- text: the first articles have readable ids
  locale text not null check (locale in ('en', 'ar', 'fr', 'es')),
  slug text not null,                   -- shared by the translations of an article
  title text not null, body text not null, description text not null,
  seo_title text not null, alt text not null, sources text not null,
  topic text not null, cover text not null, service integer not null,
  published boolean not null default false,
  published_at timestamptz, updated_at timestamptz,
  translated_from text,
  unique (locale, slug)
);
```

Questions, checklists and settings fit in `jsonb` columns with the shapes `QuestionItem`, `ChecklistItem` and `SettingsData` from `lib/admin/types.ts`. Questions also need a position, because staff can reorder them.

The table starts empty, so create the first super administrator with a script. Nobody can be invited before one exists.

## The consultation request

`POST /api/consultation/` with `Content-Type: application/json`:

```json
{ "id": "a UUID created in the browser", "fields": { "name": "…", "purpose": "7", "language": "ar" } }
```

| Status               | Meaning                                                                           |
| -------------------- | --------------------------------------------------------------------------------- |
| 200 `{ "ok": true }` | Stored. The visitor sees the receipt only after this                              |
| 400, 413, 415        | Malformed, too large (over 16 KB) or not JSON                                     |
| 422                  | An answer is missing or invalid                                                   |
| 503                  | Could not be stored. The visitor keeps the draft and can retry with the same `id` |

- The server validates with the same rules as the form: `submission`, `validate()` and `project()` in `lib/intake.ts`. `project()` keeps only the answers that belong to the chosen path.
- The field names are the keys in `lib/intake.ts`. `purpose` holds a service id as text (`purposeOf("study")` is `"7"`), or the id of an offer without its own page, such as `"tourist"`. `destination`, `nationality` and `residence` hold a country key from `content/destinations.ts`.
- `submissions.add()` must accept the same `id` twice without storing it twice.
- Send office notifications (email, WhatsApp, a spreadsheet) from the route handler, after `add()` succeeds.

### Fields

All values are text. A field is present only when the visitor's path asks for it, so read them all as optional. `groups()` in `lib/intake.ts` decides which are asked, and `display("en", field, value)` turns a stored value into readable text.

| Field                                                           | Contents                                                                      |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `role`, `name`, `contact`, `phone`, `email`, `language`         | Who asks, and how to answer. `email` is required only when `contact` is email |
| `category`, `purpose`, `destination`, `goal`, `stage`, `timing` | What they need                                                                |
| `nationality`, `residence`, `visa`, `profile`                   | Their situation. `visa` is about earlier refusals                             |
| `location`, `tools`, `details`, `notes`                         | Free text, optional                                                           |
| `consent`                                                       | Always `yes`                                                                  |

This is personal data. Limit who can read it, decide how long to keep it, and leave it out of logs.

## The staff panel, screen by screen

English only. Two roles: `editor` can do everything except manage administrators, `super` can do everything. The menu is `staffAreas` in `content/staff.ts`; on phones, areas with `tab: true` are in the bottom bar and the rest behind "More".

| Screen         | Address                                     | Data                                                                    | Saves with                                     |
| -------------- | ------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------- |
| Overview       | `/admin/`                                   | `overview()` and `alerts()`, computed from requests, articles and staff | Nothing to save                                |
| Requests       | `/admin/submissions/`                       | `submissions.list()`                                                    |                                                |
| One request    | `/admin/submissions/:id/`                   | `submissions.get()`                                                     | `mark`. Later steps and notes: **memory only** |
| Blog           | `/admin/blog/`                              | `posts.all()`, one row per article with its languages                   |                                                |
| Article editor | `/admin/blog/new/`, `/admin/blog/:id/edit/` | `posts.get()`                                                           | `submitArticle`, `unpublish`, `destroyArticle` |
| Questions      | `/admin/questions/`                         | `questionItems()`                                                       | **Memory only**                                |
| Checklists     | `/admin/checklists/`                        | `checklists()`                                                          | **Memory only**                                |
| Settings       | `/admin/settings/`                          | `settings()`                                                            | **Memory only**                                |
| Administrators | `/admin/admins/`                            | `staff.list()`, `super` only                                            | `invite`, `remove`                             |

How it behaves:

- **Every page and action starts with `requireStaff()`** (`requireStaff(true)` for `super` only). Do the same in new ones: hiding a menu entry is not protection.
- **Messages after an action** travel in the address as `?notice=`. The texts are `notices` in `messages/staff.ts`.
- **Search, filters, sorting and paging** happen in the browser (`DataTable.tsx`), on the full list.
- **Request steps** are `new`, `read`, `contacted`, `progress`, `done`. The backend only knows `unread` today: `new` means unread. A request leaves "Needs your attention" when staff change its step, not when they open it. It becomes urgent after `waitingDays`.
- **"Needs your attention" and the bell** show the same list: unread requests, drafts, and pending invitations for `super`.
- **Skeletons** come from the `loading.tsx` beside each page and appear only when an answer takes more than a moment. Set `BIDAYATE_DEMO_DELAY=1500` to see them.

### Connecting a "memory only" screen

1. Add its functions to `Backend` in `lib/backend/types.ts`. The shapes are in `lib/admin/types.ts`.
2. Make its builder in `lib/admin/data.ts` return the stored records.
3. In the screen (`components/admin/screens/`), replace `useCollection` or `useKept` with a server action that calls `requireStaff()`, validates its input with Zod, saves, and calls `revalidatePath("/", "layout")`.
4. Make the website read the same records instead of the files below.

| Screen          | File                                           | The website reads it from                                                 |
| --------------- | ---------------------------------------------- | ------------------------------------------------------------------------- |
| Steps and notes | `Requests.tsx` (`useSteps`, `request-notes-…`) | Not shown on the website                                                  |
| Questions       | `Questions.tsx`                                | `questions` in `messages/site.ts`                                         |
| Checklists      | `Checklists.tsx`                               | `content/lists.ts`                                                        |
| Settings        | `SettingsForm.tsx`                             | `content/site.ts`, `articlePanels` in `content/pages.ts`, `lib/config.ts` |

- A new checklist has no `address`. Give it a slug (`slugFrom` in `lib/article-rules.ts`). The website finds checklists by service page, so `/checklists/:slug` must read the stored ones first.
- The office address is `street` and `address` in `messages/site.ts`, shown in the footer and on the Contact page. Phone, WhatsApp, email and opening hours have fields in Settings, but the website has no place for them yet.
- When every screen is connected, delete `components/admin/preview.ts`.

## Sign-in, passwords and invitations

Today `accessAction` looks up the email address and opens a session. Password fields have no `name`, so the browser never sends them.

**Sign-in**

1. Give the password field in `AccessForm.tsx` a `name`.
2. In `accessAction` (`app/admin/actions.ts`), compare it with the stored hash (Argon2id or bcrypt) before `access.issue()`. Give the same answer for an unknown address and a wrong password, and limit attempts.
3. Add `secure: true` to `cookieOptions` in `app/admin/auth.ts` for production.

**Forgotten password**

1. Today the page itself shows a button to the reset page, for the demo. Send a link with the token by email instead, and always show the same message, whether or not the address exists.
2. The reset page reads its token from a cookie set in the same browser. A link opened from an email must bring the token in its address.
3. Give the first field of `PasswordForm.tsx` a `name`, and extend `access.completeRecovery(token)` so it also receives and stores the new password.

**Invitation**

1. `/admin/invitation/:id/` uses the account's id for now. Use a one-time token that expires, and email the link after `staff.invite()`.
2. The page only shows the result. Pass `PasswordForm` an `action` that checks the token, stores the password and sets `pending` to false. This needs a new function in `Backend`.

Check `passwordRules` (`content/staff.ts`) on the server too. Sessions last 8 hours and reset links 10 minutes (`auth.ts`). With `simulatedAccess: false`, the demo account buttons on the sign-in page disappear.

## Articles

- **One row per language.** The versions of an article share a `slug`, and the panel shows them as one. Topic, cover, service and slug are the same in every version, and the actions keep them so.
- **Address:** `/blog/:slug/`, with `/ar`, `/fr` or `/es` in front for the other languages.
- **Body:** plain text. A blank line starts a section, and its first line is the heading. Publishing needs a heading and a text in every section.
- **Drafts** can have empty fields and get a temporary slug. `articleSchema` and `draftSchema` hold the rules.
- **`service`** is an id from `routeId` in `content/routes.ts`. Those ids are stored in requests too, so never renumber them.
- **First import:** `content/posts.ts` has six articles in four languages, published today. Import `seedPosts` once, then stop reading that file. The four in `content/drafts.ts` are unpublished because they need checking against official sources.

### Cover photos

Staff upload the cover of an article. The browser turns it into a small JPEG (`readPicture` in `lib/admin/picture.ts`, limits in `coverUpload` in `content/photos.ts`) and the demo stores that picture as text, a `data:` address, in `Post.cover`. That is fine for a demo and too heavy for a real blog. To store files instead:

1. In `submitArticle` (`app/admin/actions.ts`), upload the picture to your storage when `isUploaded(cover)` is true, and save the file's address in `cover`.
2. Accept that address in `articleSchema` (`lib/article-rules.ts`) and return it from `photoAsset` (`content/photos.ts`).
3. Allow its host in `images.remotePatterns` in `next.config.ts`.

Until then, a link to such an article shared on social networks shows the standard office photo. Older articles keep their photo key.

## One language in, four languages out

Staff write in one language. The backend translates.

1. **Articles: done, with DeepL.** Put a key in `DEEPL_API_KEY` and restart the site. `submitArticle` then translates after publishing when "Translate into the other languages" is on.
   - `lib/translate.ts` talks to DeepL. It translates line by line, because the line breaks of `body` separate headings, text and sections. To use another service, change `request()` there.
   - `lib/backend/translate-article.ts` creates or updates the other languages, published, with the same `slug`, `topic`, `cover` and `service` and with `translatedFrom` set. It works with any backend: `translate: (id) => translateArticle(yourBackend.posts, id)`. Leave `translate` out when `translationReady()` is false, and the editor says that translation is not connected.
   - If DeepL fails, the article stays published in its own language, staff are asked to publish again, and the reason is in the server log.
   - The switch starts off when a person wrote the other languages, as in the first six articles, so a small correction never replaces their work.
2. **Questions, checklists and settings.** Each saved record has `pending`: the languages that need a new translation. Translate those, then empty the list.

For questions, checklists and settings, reuse `translateLines()` from `lib/translate.ts` after the save, so a failed translation never loses the text. Staff can open any translation from the article's last step and correct it; that sends `translate=off`. Publishing the original again with the switch on replaces the corrections.

## Services and keys to set up

The owner has no accounts or keys yet. Create these with the owner, in the company's name, so access stays with the office.

| Service                          | Needed for                                       | State of the code                           | Variable                                 |
| -------------------------------- | ------------------------------------------------ | ------------------------------------------- | ---------------------------------------- |
| Database, for example PostgreSQL | Requests, articles, staff, sessions              | To write: `lib/backend/`                    | Your choice, for example `DATABASE_URL`  |
| DeepL API, free or paid plan     | Translating articles                             | **Done**, only the key is missing           | `DEEPL_API_KEY`                          |
| Email sending                    | Invitations, password resets, new request alerts | To write                                    | Your choice                              |
| File storage                     | Cover photos of articles                         | To write, see [Cover photos](#cover-photos) | Your choice                              |
| Hosting and domain               | Putting the site online                          | Any host that runs Node.js                  | `NEXT_PUBLIC_SITE_URL`, `SITE_INDEXABLE` |

Where a key goes:

- **On your computer:** in `.env.local`, copied from `.env.example`. Git ignores it. Restart the site after a change.
- **Online:** in the environment settings of the host, never in a file.
- **Never** in the code, in GitHub, in a message, or in a name that starts with `NEXT_PUBLIC_`: those reach the browser.

To check DeepL once the key is there: open **New article** in the panel, write a short one, and publish it with "Translate into the other languages" on. The message says "Article published in every language", and the four languages are listed in the last step. This has only been tested with a stand-in for DeepL, so do it once with the real key. If it fails, the server log shows the status: 403 means a wrong key, 456 that the monthly limit is reached.

`npm start` answers on `localhost` only. On a server or in a container, run `npx next start -H 0.0.0.0`.

## Environment

| Variable               | Purpose                                                                          |
| ---------------------- | -------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Public address, used in canonical links, social images and the sitemap           |
| `SITE_INDEXABLE`       | `true` lets search engines in. Anything else keeps the site out                  |
| `BIDAYATE_DEMO_DELAY`  | Milliseconds before the sample lists answer, to see the skeletons (0 by default) |
| `DEEPL_API_KEY`        | DeepL key for translating articles. Secret, server only                          |
| `BIDAYATE_DEMO_DB`     | Path of the local sample database                                                |

`NEXT_PUBLIC_SITE_URL` and `SITE_INDEXABLE` are read when the site is built, so build again after changing them. Add your own variables (database, email, translation, storage) to `.env.example` without their values, and never start a secret's name with `NEXT_PUBLIC_`.

## Tests

`npm run lint`, `npm run typecheck` and `npm test` are quick. `npm run e2e` runs the browser tests against a build and its own sample database. `tests/staff.spec.ts` covers the panel, `tests/forms.spec.ts` and `tests/personas.spec.ts` the form. They rely on the sample data and sign-in, so give them a test database with the same records when you switch.

## Before launch

- [ ] Real backend, sign-in, backups and data retention. Check that `/admin/` cannot be opened without a password
- [ ] `DEEPL_API_KEY`, and someone to read each translation
- [ ] Rate limiting and spam protection on `POST /api/consultation/`
- [ ] Office notifications for new requests
- [ ] Phone, WhatsApp, email and opening hours, if the office gets them. It has given its address only
- [ ] Legal review of the privacy policy and terms (`messages/`), including nationality and country of residence, which the form asks for
- [ ] Review of the Arabic, French and Spanish text and of the published articles
- [ ] Confirm the Home hero picture: it is AI-generated (see [credits](credits.md))
- [ ] `NEXT_PUBLIC_SITE_URL` and `SITE_INDEXABLE=true`
