# Bidayate

Website of Bidayate, a visa, residency and digital paperwork office in Laayoune, Morocco. English, Arabic (right to left), French and Spanish.

Next.js 16 (App Router), React 19, TypeScript, Tailwind 4 with plain CSS, GSAP and Lenis for motion, Radix for controls, Zod for validation.

## Start

Needs Node with `node:sqlite` (developed on Node 26).

```bash
npm ci
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000, staff area at /admin/login/
```

| Command | What it does |
|---|---|
| `npm run build`, `npm start` | Production build and server |
| `npm run start:lan` | Serves the build to phones on the same Wi-Fi, at `http://<this computer's address>:3001` |
| `npm run lint`, `npm run typecheck`, `npm run format` | Code checks and formatting |
| `npm test` | Unit tests |
| `npm run e2e` | Browser tests against the production build. Run `npm run build` and `npx playwright install chromium --only-shell` first |
| `npm run routes` | Checks every public address on the running dev server |

Settings and keys go in `.env.local`, which Git ignores. [Services and keys to set up](docs/backend.md#services-and-keys-to-set-up) lists the accounts the site needs before launch.

## Where things are

| Folder | Contents |
|---|---|
| `app/` | Routes. `[[...path]]` serves every public page, `admin/` the staff area, `api/consultation/` the form |
| `content/` | What the site shows: pages, services, countries, menus, photos, articles |
| `messages/` | Interface text, as `[English, Arabic, French, Spanish]`. `staff.ts` holds the staff area's text, in English only |
| `components/` | `sections/` page sections, `templates/` page types, `ui/` controls, `consultation/` the form, `admin/` the staff area (`screens/` has one file per screen), `shadcn/` the shadcn/ui parts it is built from |
| `lib/admin/` | What the staff screens show, read from the website's own content |
| `lib/backend/` | **The backend contract and its local sample.** Start with [docs/backend.md](docs/backend.md) |
| `lib/` | Address resolving, form rules (`intake.ts`), motion settings (`motion.ts`), environment settings (`config.ts`) |
| `styles/` | Brand fonts and colours in `tokens.css`, shared by the website and the staff area. `admin.css` is the staff theme, the rest is the website, one file per area |
| `tests/` | Unit tests (`*.test.ts`) and browser tests (`*.spec.ts`) |

## Common changes

- **Add, move or remove a section on a main page:** edit the list of that page in `content/page-sections.ts`.
- **Create a new kind of section:** add its options to `SectionSpec` in the same file and its component to `components/sections/registry.tsx`. TypeScript reports anything missing.
- **Change text:** find it in `messages/` and edit all four languages.
- **Add a page:** add a name to `routeId` and a line to `routes` in `content/routes.ts`, then give it sections in `content/page-sections.ts`. Never renumber existing ids: service ids are stored in requests.
- **Add or hide a service:** `content/registry.ts` (`published`). Menus, footer, form and sitemap follow.
- **Give a country its own copy:** add it to `destinations` in `content/destinations.ts`. Every other country uses the shared page.
- **Correct a country name:** `content/country-names.json`. The English name also makes the page address.
- **Add a photo:** put it in `public/images/bidayate/photos/`, register it in `content/photos.ts` and credit it in [docs/credits.md](docs/credits.md).
- **Add a staff screen:** add its address and menu entry to `content/staff.ts`, its text to `messages/staff.ts`, its data to `lib/admin/data.ts`, its screen to `components/admin/screens/` and its page to `app/admin/(panel)/`. Start the page with `requireStaff()`. `DataTable`, `SortableList`, `EditSheet` and `fields` in `components/admin/` cover most screens.
- **Add a shadcn/ui part:** `npx shadcn@latest add <name>`. It lands in `components/shadcn/` and takes the brand colours from `styles/admin.css`.
- **Change what an article may contain:** `lib/article-rules.ts`. The editor, the server and the public page share it.
- **Adjust the airplane, globe or animation speeds:** `lib/motion.ts`.
- **Keep the airplane away from a form:** put `data-plane-quiet` on the form's box.

Text, colours, sizes and timings are never written into components. They come from `messages/`, `content/`, CSS variables and `lib/motion.ts`.
