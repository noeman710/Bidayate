# Bidayate content handoff

Internal documentation for the production copy pass. This file is not a public route.

The frontend copy is production-intent. The site is not ready to launch until the backend, legal approval and verified operational details are connected.

## Company facts used

| Fact | Source | Status |
|---|---|---|
| Brand name Bidayate / بدايات | Project brief and existing site | Used |
| Consulting office in Laayoune, Morocco | Project brief | Used as the only public location |
| Four languages: English, Arabic, French, Spanish | Project brief and owner decision | Used |
| Worldwide visa and residency positioning | Client clarification, 28 December 2026 | Used |
| Digitalization of administrative procedures | Client clarification, 28 December 2026 | Used |
| Decisions remain with the relevant authorities | Project brief | Used |
| Street address, hours, phone, WhatsApp, email, map, social links | Not provided | Hidden |
| Team names, partners, testimonials, statistics, prices | Not provided | Hidden |
| Active destination pages beyond Spain | Worldwide enquiries | Open the consultation form with the destination selected |

## Route and copy coverage

Copy lives in `messages/*.ts` as `[en, ar, fr, es]` tuples, plus `content/*.ts` for services, lists, destinations and drafts.

| Route | Public title key or source | Lead / body source | Confirmation |
|---|---|---|---|
| `/` | `hero`, homepage section keys | `heroSubtitle`, dial, destinations, process, about, blog, FAQ | Ready as copy |
| `/services/` | `servicesTitle` | `servicesLead`, registry categories | Service scope still needs client confirmation |
| `/services/visas/` | registry heading | registry description and offers | Tourist, visitor, business and transit remain enquiry offers without dedicated pages |
| `/services/administration/` | route 4 title | `adminIntro` | Ready as copy |
| `/services/family-reunification/` | route 6 | `content/services.ts` | Ready as copy |
| `/services/student-visa/` | route 7 | `content/services.ts` | Stage enums remain `exploring` / `admitted` |
| `/services/work-visa/` | route 8 | `content/services.ts` | Stage enums remain `exploring` / `offer` / `authorization` |
| `/services/entrepreneur-visa/` | route 9 | `content/services.ts` | No longer destination-locked |
| `/services/residence-permits/` | route 10 | `content/services.ts` | Also used as the residency category page |
| `/services/documents/` | route 11 | `content/services.ts` | Ready as copy |
| `/services/appointments/` | route 12 | `content/services.ts` | Ready as copy |
| `/services/follow-up/` | route 13 | `content/services.ts` | Ready as copy |
| `/services/digitalization/` | route 15 | `content/services.ts` | Ready as copy |
| `/services/business/`, `/services/business-creation/`, `/services/digital-solutions/` | unavailable title | `unavailableLead` | Dormant until the client confirms scope |
| `/destinations/` | `exploreDestinations` | `destinationsLead` | Searchable worldwide directory with a Europe filter |
| `/destinations/spain/` | `spain` | `move`, `spainSection`, `spainBody` | Only confirmed destination page |
| `/resources/` | `resourcesTitle` | `guideLead` | Ready as copy |
| `/blog/`, `/blog/category/:topic/` | `blogTitle` or topic title | `blogLead` / `topicLead` | No public articles until drafts are approved and published |
| `/checklists/`, `/checklists/:topic/` | `listsTitle` | `listLead`, `content/lists.ts` | Business list 14 stays hidden |
| `/faq/` | route 25 | `faqLeadPage`, shared `questions` | Ready as copy |
| `/about/` | `aboutTitle` | `aboutLead`, `aboutWho`, `approach` | Team section hidden |
| `/contact/` | `contactTitle` | `contactLead`, `contactHelp` | Direct channels hidden |
| `/consultation/` | route 28 | `intake.intro` | Payload keys unchanged |
| `/consultation/confirmation/` | receipt or empty state | `intake.receipt` / `intake.missing` | Success only after `/api/consultation/` returns `ok` |
| `/privacy/`, `/terms/` | route titles | draft fragments | Awaiting legal approval |
| `/sitemap/` | route 33 | `sitemapLead` | Excludes unpublished services and drafts |
| Admin workspace | `components/admin/content.ts` | English staff copy | Local preview until real auth exists |

Homepage FAQ uses the first five shared questions: services, countries, next, approval, prepare.

## Dynamic data

| Source | What it supplies | Empty behaviour |
|---|---|---|
| `content/registry.ts` | Categories, offers, hidden legacy routes | Unpublished offers stay out of menus |
| `content/destinations.ts` | Confirmed country pages and the enquiry country list | Countries without a guide open the consultation form |
| `content/posts.ts` + `content/drafts.ts` | Unpublished editorial drafts | Public blog shows the empty state |
| `lib/demo.ts` | Local staff inbox, accounts and article store | Isolated development data only |
| `content/site.ts` `socialProof` | Optional team block | Hidden while `enabled` is false |
| `content/site.ts` `legalApproval` | Internal legal status | Not shown as a public approval claim |

## Integration table

| Content / behaviour | Frontend expectation | Backend or client dependency |
|---|---|---|
| Public services | Localized titles, descriptions and active routes | Confirm service scope and destination coverage |
| Destinations | Country id, localized name, image, optional detail route | Confirm active detail pages |
| Contact | Render a channel only when a verified value exists | Client provides address, hours, email, phone, WhatsApp, map and social links |
| Team, partners, feedback | Render only when populated | Client approval and permission to publish |
| Blog | Published article fields already used by the templates | Database publishing, authorization and approved translations |
| Intake form | Existing field keys, conditional paths, validation and loading | Secure server validation, anti-spam and real lead storage |
| Submission receipts | Show success only after an accepted request | Genuine backend acknowledgement; optional safe reference |
| Staff notifications | No simulated live delivery in public copy | Secure server integration |
| Submissions | Authorized read-only list and detail | Backend retrieval and access control |
| Admin access | Current local account selector | Real authentication, roles and password recovery |
| Legal | Draft fragments in four languages | Confirm entity, processing, retention and launch approval |
| Analytics | No new tracking added | Consent and a real analytics integration if approved |

## Launch dependencies

- Replace the local SQLite consultation handler with a real accepted-request acknowledgement before treating confirmation as production success.
- Do not activate live personal-data collection until the privacy policy and consent wording are approved.
- Supply verified contact channels before showing call, email, WhatsApp, hours or map links.
- Confirm whether standalone business creation or broader digital-solutions work remains in scope.
- Confirm which destination pages besides Spain can be published, with verified content.
- Approve editorial drafts and translations before publishing them.
- Replace fictional staff accounts and the local article store with real authentication and persistence.
- Keep income range hidden until the client approves pathways, currencies and ranges.

## Checks

Recorded after this pass in the implementation summary. Do not treat passing local checks as launch approval.
