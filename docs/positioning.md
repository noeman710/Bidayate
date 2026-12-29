# International positioning, 2026-12-29

This update overrides the Spain-first positioning in `bidayate-kit/`.

## Configuration

- `content/registry.ts`: the three service categories, their offers, menu links and the homepage chooser. Set `published` on an offer or a `legacyServices` entry to show or hide it.
- `content/destinations.ts`: confirmed destination pages and the country list. To add a destination, add a route in `content/routes.ts` and an entry here.
- `content/site.ts`: `socialProof` switches. The team link and team photograph on Home and About are off.
- `content/editorial-plan.ts`: future article topics. None are published.
- `messages/flows.ts`: copy for the new consultation fields.

## Routes

Categories reuse existing URLs: `/services/visas/`, `/services/residence-permits/` and `/services/digitalization/`. Public breadcrumbs place all three under Services. The route manifest and admin labels are unchanged.

`/services/business/`, `/services/business-creation/` and `/services/digital-solutions/` still work by direct URL but are no longer listed in menus. The earlier digitalization copy remains in `content/services.ts`. `/services/entrepreneur-visa/` stays specific to Spain and is linked from the Spain page.

## Awaiting client confirmation

- Exact scope of digitalization.
- Which residency offers to present individually, including family residency.
- Whether business creation and digital solutions should return.
- Any further destinations that deserve their own page.
- Team, partner, testimonial and results content.
