export type PhotoAsset = {
  src: string;
  width: number;
  height: number;
  focus: string;
};

const asset = (path: string, width: number, height: number, focus: string): PhotoAsset => ({
  src: `/images/bidayate/${path}`,
  width,
  height,
  focus,
});

/** Canonical files from the photography pack. Keys stay stable for existing content. */
const assets = {
  worldwide: asset("hero/worldwide.webp", 2172, 724, "50% 62%"),
  study: asset("services/study.webp", 1122, 1402, "50% 35%"),
  work: asset("services/work.webp", 1122, 1402, "50% 40%"),
  family: asset("services/family.webp", 1122, 1402, "50% 40%"),
  travel: asset("services/travel.webp", 1024, 1536, "50% 42%"),
  residency: asset("services/residency.webp", 1122, 1402, "50% 38%"),
  digital: asset("services/digital.webp", 1122, 1402, "50% 40%"),
  consultation: asset("services/consultation.webp", 1024, 1536, "50% 40%"),
  china: asset("destinations/china.webp", 1536, 1024, "50% 50%"),
  "united-states": asset("destinations/united-states.webp", 1536, 1024, "50% 50%"),
  france: asset("destinations/france.webp", 1536, 1024, "50% 50%"),
  canada: asset("destinations/canada.webp", 1536, 1024, "50% 50%"),
  spain: asset("destinations/spain.webp", 1536, 1024, "50% 48%"),
  "united-kingdom": asset("destinations/united-kingdom.webp", 1536, 1024, "50% 50%"),
  germany: asset("destinations/germany.webp", 1536, 1024, "50% 50%"),
  "united-arab-emirates": asset("destinations/united-arab-emirates.webp", 1536, 1024, "50% 50%"),
  processRequest: asset("process/01-request.webp", 1448, 1086, "50% 45%"),
  processReview: asset("process/02-review.webp", 1448, 1086, "50% 45%"),
  processGuidance: asset("process/03-guidance.webp", 1448, 1086, "50% 45%"),
  visaConsultation: asset("articles/first-visa-consultation.webp", 1536, 1024, "50% 42%"),
  familyPreparation: asset("articles/family-preparation.webp", 1536, 1024, "50% 45%"),
  studentPreparation: asset("articles/student-preparation.webp", 1536, 1024, "50% 42%"),
  digitalDocuments: asset("articles/digital-documents.webp", 1672, 941, "50% 50%"),
  about: asset("general/about-assistance.webp", 1536, 1024, "50% 40%"),
  error404: asset("general/error-404.webp", 1774, 887, "46% 52%"),
} as const;

type AssetId = keyof typeof assets;

const aliases: Record<string, AssetId> = {
  worldwide: "worldwide",
  hero: "consultation",
  campus: "study",
  study: "study",
  workplace: "work",
  work: "work",
  reunion: "family",
  family: "family",
  traveler: "travel",
  travel: "travel",
  newhome: "residency",
  residency: "residency",
  digital: "digital",
  consultation: "consultation",
  office: "about",
  team: "about",
  phone: "consultation",
  documents: "digitalDocuments",
  letters: "visaConsultation",
  household: "familyPreparation",
  business: "work",
  neighborhood: "spain",
  street: "spain",
  spain: "spain",
  china: "china",
  "united-states": "united-states",
  france: "france",
  canada: "canada",
  "united-kingdom": "united-kingdom",
  germany: "germany",
  "united-arab-emirates": "united-arab-emirates",
  "cities/barcelona": "spain",
  "cities/paris": "worldwide",
  "cities/dubai": "worldwide",
  "process/request": "processRequest",
  "process/review": "processReview",
  "process/prepare": "processGuidance",
  "winding-road": "error404",
  "visa-consultation": "visaConsultation",
  "family-preparation": "familyPreparation",
  "student-preparation": "studentPreparation",
  "digital-documents": "digitalDocuments",
  about: "about",
};

const bySrc = new Map(Object.values(assets).map(item => [item.src, item]));

/** Resolve a content key, alias or public URL to the pack asset. */
export function photoAsset(key: string): PhotoAsset {
  if (key.startsWith("/images/bidayate/")) return bySrc.get(key) ?? assets.about;
  const id = aliases[key];
  return id ? assets[id] : assets.about;
}

export const photoSrc = (key: string) => photoAsset(key).src;
export const photoFocus = (key: string) => photoAsset(key).focus;
