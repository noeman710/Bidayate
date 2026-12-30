import type { Key } from "@/messages/site";
import regionCodes from "./regions.json";
import { photoFocus, photoSrc } from "./photos";
import { groups, routeId, countryRoute, href, type Locale } from "./routes";

export type Destination = {
  /** Value stored in the consultation form. */
  id: string;
  /** ISO 3166-1 alpha-2 code. */
  country: string;
  /** Confirmed destination page in content/routes.ts. */
  route: number;
  photo: string;
  preview: string;
  /** Page title. */
  heading: Key;
  lead: Key;
  /** Heading above its services. */
  servicesHeading: Key;
  action: Key;
  question: Key;
  /** Service pages offered for this destination. */
  services: readonly number[];
  /** Service pages whose content only concerns this destination. */
  specific: readonly number[];
  /** Articles written about this destination. */
  articles: readonly string[];
};

/** Destinations with their own route and copy. Every other country uses the shared page. */
export const destinations: readonly Destination[] = [
  {
    id: "spain",
    country: "ES",
    route: routeId.spain,
    photo: "street",
    preview: "spain",
    heading: "spain",
    lead: "move",
    servicesHeading: "spainSection",
    action: "seeSpain",
    question: "spainQuestion",
    services: groups[routeId.visas],
    specific: [],
    articles: ["questions-for-an-employer-in-spain"],
  },
];

export const destinationRoutes = destinations.map((item) => item.route);
const destinationById = (id?: string) => destinations.find((item) => item.id === id);
export const destinationByRoute = (route: number) => destinations.find((item) => item.route === route);
export const destinationForService = (route: number) => destinations.find((item) => item.specific.includes(route))?.id;
export const destinationForArticle = (slug: string) => destinations.find((item) => item.articles.includes(slug))?.id;

const codes = (
  "AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ " +
  "CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET " +
  "FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT " +
  "JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY " +
  "MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM " +
  "PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ " +
  "TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW"
).split(" ");

const cache = new Map<Locale, Record<string, string>>();

/** Every country a visitor can ask about, sorted in the visitor's language. */
export function countries(l: Locale): Record<string, string> {
  const known = cache.get(l);
  if (known) return known;
  const names = new Intl.DisplayNames(l, { type: "region" });
  const order = new Intl.Collator(l);
  const list = codes.map((code) => [countryId(code), names.of(code) ?? code]).sort((a, b) => order.compare(a[1], b[1]));
  const result = Object.fromEntries(list);
  cache.set(l, result);
  return result;
}

// Include transcontinental destinations for visitors browsing Europe.
const europe = new Set(
  (
    "AD AL AM AT AZ BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GE GR HR HU IE IS IT KZ LI LT LU " +
    "LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM TR UA VA XK"
  ).split(" "),
);

const countryId = (code: string) => destinations.find((item) => item.country === code)?.id ?? code.toLowerCase();

export function countryAliases(): Record<string, string> {
  return {
    ...countries("en"),
    gb: "UK United Kingdom Britain Great Britain",
    us: "USA United States of America",
    tr: "Turkey Türkiye",
  };
}

/** Photographs of particular countries. The rest share one that shows no particular place. */
const landmarks: Record<string, string> = {
  ES: "spain",
  FR: "france",
  DE: "germany",
  GB: "united-kingdom",
  CN: "china",
  US: "united-states",
  CA: "canada",
  AE: "united-arab-emirates",
};
const photos = new Map(Object.entries(landmarks).map(([code, photo]) => [countryId(code), photo]));
export const countryPhoto = (id: string) => photos.get(id) ?? "traveler";
export const hasLandmark = (id: string) => photos.has(id);

/** Where the office is. */
export const officeCountry = "MA";

/** ISO code of a country id, for its flag and its place on the globe. */
export const countryCode = (id: string) => destinationById(id)?.country ?? id.toUpperCase();
export const flagSrc = (code: string) => `/flags/${code.toLowerCase()}.webp`;
/** The airplane tows these in order: the European flag first, then one country at a time. */
export const flagTour = ["EU", "ES", "FR", "DE", "IT", "PT", "NL", "BE", "GB", "CA", "US", "CN"] as const;

export const regions = Object.keys(regionCodes) as (keyof typeof regionCodes)[];
export type Region = (typeof regions)[number];

export const isCountry = (id = "") => Object.hasOwn(countries("en"), id);

const slugs = new Map(
  Object.entries(countries("en")).map(([id, name]) => [
    id,
    name
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
  ]),
);
const ids = new Map([...slugs].map(([id, slug]) => [slug, id]));
export const countryBySlug = (slug: string) => ids.get(slug);

/** The page of a country: its own route when it has one, otherwise the shared page. */
export function countryPage(id: string) {
  const own = destinationById(id);
  return own ? { route: own.route, slug: "" } : { route: countryRoute, slug: slugs.get(id)! };
}
const target = (l: Locale, id: string) => {
  const { route, slug } = countryPage(id);
  return { id, href: href(l, route, slug) };
};

export function worldwideDirectory(l: Locale) {
  return Object.entries(countries(l)).map(([id, name]) => {
    const code = countryCode(id),
      european = europe.has(code);
    return {
      ...target(l, id),
      name,
      code,
      flag: flagSrc(code),
      popular: hasLandmark(id),
      region: european
        ? ("europe" as const)
        : (regions.find((region) => region !== "europe" && regionCodes[region].includes(code)) ?? ("asia" as const)),
    };
  });
}

/** Destinations featured on the homepage, in the menus and in the sitemap. */
export const featuredDestinations = ["ES", "FR", "DE", "GB", "CN", "US"]
  .map(countryId)
  .map((id) => ({ id, photo: countryPhoto(id), ...countryPage(id) }));

export function directoryFor(l: Locale) {
  const names = countries(l);
  return featuredDestinations.map(({ id, photo }) => ({
    ...target(l, id),
    name: names[id],
    image: photoSrc(photo),
    focus: photoFocus(photo),
  }));
}
