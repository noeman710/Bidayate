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

/** Licensed photographs, credited in docs/credits.md. Keys stay stable for existing content. */
const assets = {
  worldwide: asset("photos/worldwide.webp", 2400, 1600, "50% 45%"),
  study: asset("photos/study.webp", 2400, 1600, "56% 35%"),
  work: asset("photos/work.webp", 1602, 2400, "45% 25%"),
  family: asset("photos/family.webp", 2400, 1599, "45% 35%"),
  travel: asset("photos/travel.webp", 2400, 1600, "54% 35%"),
  residency: asset("photos/residency.webp", 2400, 1350, "50% 40%"),
  digital: asset("photos/digital.webp", 2400, 1600, "52% 35%"),
  consultation: asset("photos/consultation.webp", 2400, 1599, "62% 35%"),
  china: asset("photos/china.webp", 2400, 1570, "50% 50%"),
  "united-states": asset("photos/united-states.webp", 2400, 1628, "66% 40%"),
  france: asset("photos/france.webp", 2400, 1602, "45% 55%"),
  canada: asset("photos/canada.webp", 2400, 1600, "48% 55%"),
  spain: asset("photos/spain.webp", 2400, 1350, "52% 45%"),
  "united-kingdom": asset("photos/united-kingdom.webp", 2400, 1800, "44% 40%"),
  germany: asset("photos/germany.webp", 2400, 1602, "52% 40%"),
  "united-arab-emirates": asset("photos/united-arab-emirates.webp", 2400, 1600, "50% 45%"),
  processRequest: asset("photos/request.webp", 2400, 1789, "45% 40%"),
  processReview: asset("photos/review.webp", 2400, 1600, "50% 45%"),
  processGuidance: asset("photos/guidance.webp", 2400, 1602, "45% 35%"),
  visaConsultation: asset("photos/visa-consultation.webp", 2400, 1602, "55% 45%"),
  familyPreparation: asset("photos/relatives.webp", 2400, 1600, "55% 40%"),
  studentPreparation: asset("photos/students.webp", 2400, 1600, "70% 40%"),
  digitalDocuments: asset("photos/documents.webp", 2400, 1600, "62% 55%"),
  about: asset("photos/about.webp", 2400, 1602, "55% 40%"),
  business: asset("photos/business.webp", 2400, 1600, "50% 40%"),
  premises: asset("photos/premises.webp", 2400, 1600, "50% 50%"),
  agreement: asset("photos/agreement.webp", 2400, 1600, "52% 50%"),
  meeting: asset("photos/meeting.webp", 2400, 1600, "46% 40%"),
  error404: asset("photos/road.webp", 2400, 1407, "50% 55%"),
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
  business: "business",
  premises: "premises",
  agreement: "agreement",
  meeting: "meeting",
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
  "cities/paris": "france",
  "cities/dubai": "united-arab-emirates",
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

const bySrc = new Map(Object.values(assets).map((item) => [item.src, item]));

/** Pictures staff upload as an article cover. The browser makes them smaller before they are sent. */
export const coverUpload = {
  types: ["image/jpeg", "image/png", "image/webp"],
  /** The largest file staff can choose. */
  maxMegabytes: 15,
  /** Tried in order until the result is at most `maxStored` characters. A server action accepts 1 MB. */
  attempts: [
    { side: 1600, quality: 0.82 },
    { side: 1600, quality: 0.65 },
    { side: 1280, quality: 0.6 },
    { side: 960, quality: 0.5 },
  ],
  maxStored: 640_000,
} as const;
/** Whether a cover is an uploaded picture instead of a photo key. */
export const isUploaded = (key: string) => key.startsWith("data:image/");

/** Resolve a content key, alias, public URL or uploaded picture. */
function photoAsset(key: string): Pick<PhotoAsset, "src" | "focus"> {
  if (isUploaded(key)) return { src: key, focus: "50% 50%" };
  if (key.startsWith("/images/bidayate/")) return bySrc.get(key) ?? assets.about;
  const id = aliases[key];
  return id ? assets[id] : assets.about;
}

export const photoSrc = (key: string) => photoAsset(key).src;
export const photoFocus = (key: string) => photoAsset(key).focus;

/** Photo keys an article cover can have, besides an uploaded picture. */
export const articleCovers = [
  "hero",
  "family",
  "study",
  "work",
  "residency",
  "spain",
  "street",
  "office",
  "team",
  "documents",
  "phone",
  "business",
  "household",
  "neighborhood",
  "letters",
  "visa-consultation",
  "family-preparation",
  "student-preparation",
  "digital-documents",
] as const;
