/** Fictional requests for the local sample backend. Delete this file together with local.ts. */
type Sample = { daysAgo: number; unread: boolean; fields: Record<string, string> };

/** Raise this when the samples change, so existing local databases receive the new ones. */
export const samplesVersion = 2;

const detailed = [
  {
    name: "Nora Sample",
    language: "ar",
    purpose: "6",
    profile: "employee",
    stage: "partner",
    destination: "spain",
    visa: "yes",
    notes: "Which questions should I prepare for a family consultation?",
  },
  {
    name: "Sam Demo",
    language: "fr",
    purpose: "7",
    profile: "student",
    stage: "admitted",
    destination: "spain",
    visa: "no",
    notes: "I have a place at a university. Can we review my admission letter?",
  },
  {
    name: "Alex Example",
    language: "en",
    purpose: "14",
    profile: "entrepreneur",
    stage: "idea",
    notes: "I want to open a small shop in Morocco.",
  },
  {
    name: "Dani Sample",
    language: "es",
    purpose: "8",
    profile: "employee",
    stage: "offer",
    destination: "spain",
    visa: "no",
    notes: "I have received a job offer. What should I ask my employer?",
  },
];

const people = "Amal Yassin Lina Karim Sofia Omar Hana Adam Meryem Ilyas Salma Rayan".split(" ");
const languages = ["ar", "fr", "ar", "es", "en"];
const destinations = ["spain", "fr", "spain", "de", "ca", "it", "gb", "spain", "us", "ae"];
const projects: Record<string, string>[] = [
  { purpose: "7", profile: "student", stage: "admitted" },
  { purpose: "6", profile: "employee", stage: "partner" },
  { purpose: "tourist", profile: "employee" },
  { purpose: "8", profile: "employee", stage: "offer" },
  { purpose: "7", profile: "student", stage: "admitted" },
  { purpose: "14", profile: "entrepreneur", stage: "idea" },
  { purpose: "10", profile: "employee" },
];
/** How many days ago each extra request arrived. */
const days = [
  1, 2, 2, 4, 5, 5, 6, 8, 9, 11, 12, 12, 14, 15, 17, 19, 20, 20, 23, 25, 26, 29, 31, 33, 36, 38, 41, 43, 46, 48, 52, 55,
  59, 61, 66, 70, 74, 79, 83, 88,
  // The quarter before, to compare with.
  92, 95, 97, 101, 104, 108, 111, 113, 118, 121, 126, 130, 134, 137, 142, 147, 151, 156, 160, 165, 169, 174, 178,
];

const contact = (i: number) => ({
  role: "applicant",
  email: `sample${i + 1}@example.test`,
  phone: `+000 000 000 ${String(i).padStart(3, "0")}`,
  contact: "whatsapp",
  consent: "yes",
});

export const sampleRequests: Sample[] = [
  ...detailed.map((fields, i) => ({ daysAgo: i, unread: i < 2, fields: { ...contact(i), ...fields } })),
  ...days.map((daysAgo, n) => {
    const i = n + detailed.length,
      project = projects[n % projects.length];
    return {
      daysAgo,
      unread: daysAgo < 3,
      fields: {
        ...contact(i),
        name: `${people[n % people.length]} Example`,
        language: languages[n % languages.length],
        ...project,
        ...(project.purpose === "14" ? {} : { destination: destinations[n % destinations.length] }),
      },
    };
  }),
];
