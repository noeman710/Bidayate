import type { Key } from "@/messages/site";
import { photoFocus, photoSrc } from "./photos";
import { href, type Locale } from "./routes";

export type Destination = {
  /** Value stored in the consultation form. */
  id: string;
  /** ISO 3166-1 alpha-2 code. */
  country: string;
  /** Confirmed destination page in content/routes.ts. */
  route: number;
  photo: string;
  preview: string;
  lead: Key;
  action: Key;
  question: Key;
  /** Service pages offered for this destination. */
  services: readonly number[];
  /** Service pages whose content only concerns this destination. */
  specific: readonly number[];
  /** Articles written about this destination. */
  articles: readonly string[];
};

/** Add an entry here, together with its route, to publish another destination. */
export const destinations: readonly Destination[] = [
  {
    id: "spain",
    country: "ES",
    route: 18,
    photo: "street",
    preview: "spain",
    lead: "move",
    action: "seeSpain",
    question: "spainQuestion",
    services: [6, 7, 8, 9, 10],
    specific: [],
    articles: ["questions-for-an-employer-in-spain"],
  },
];

export const destinationRoutes = destinations.map(item => item.route);
export const destinationById = (id?: string) => destinations.find(item => item.id === id);
export const destinationByRoute = (route: number) => destinations.find(item => item.route === route);
export const destinationForService = (route: number) => destinations.find(item => item.specific.includes(route))?.id;
export const destinationForArticle = (slug: string) => destinations.find(item => item.articles.includes(slug))?.id;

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
  const list = codes
    .map(code => [countryId(code), names.of(code) ?? code])
    .sort((a, b) => order.compare(a[1], b[1]));
  const result = Object.fromEntries(list);
  cache.set(l, result);
  return result;
}

// Include transcontinental destinations for visitors browsing Europe.
const europe = new Set((
  "AD AL AM AT AZ BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GE GR HR HU IE IS IT KZ LI LT LU " +
  "LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM TR UA VA XK"
).split(" "));

const countryId = (code: string) => destinations.find(item => item.country === code)?.id ?? code.toLowerCase();

export function countryAliases(): Record<string, string> {
  return { ...countries("en"), gb: "UK United Kingdom Britain Great Britain", us: "USA United States of America", tr: "Turkey Türkiye" };
}

function target(l: Locale, id: string) {
  const page = destinationById(id);
  return { id, href: href(l, page?.route ?? 28), intent: page ? undefined : { destination: id } };
}

export function worldwideDirectory(l: Locale) {
  const europeanIds = new Set([...europe].map(countryId));
  return Object.entries(countries(l)).map(([id, name]) => ({
    ...target(l, id), name, europe: europeanIds.has(id),
  }));
}

/** Featured destinations on the homepage. */
export const featuredDestinations = [
  ["ES", "spain"], ["FR", "france"], ["DE", "germany"],
  ["GB", "united-kingdom"], ["CN", "china"], ["US", "united-states"],
].map(([country, photo]) => {
  const id = countryId(country);
  return { id, photo, route: destinationById(id)?.route ?? 28 };
});

export function directoryFor(l: Locale) {
  const names = countries(l);
  return featuredDestinations.map(({ id, photo }) => {
    return { ...target(l, id), name: names[id], image: photoSrc(photo), focus: photoFocus(photo) };
  });
}
