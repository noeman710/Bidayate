import { translate, type Locale, type Text } from "@/content/routes";

const copy = {
  category: ["What do you need help with?", "ما الذي تحتاج إلى مساعدة فيه؟", "De quelle aide avez-vous besoin ?", "¿En qué necesitas ayuda?"],
  visaType: ["Visa type", "نوع التأشيرة", "Type de visa", "Tipo de visado"],
  goal: ["Purpose of your residency", "الغرض من إقامتك", "Motif de votre séjour", "Motivo de tu residencia"],
  assistance: ["Type of assistance", "نوع المساعدة", "Type d’assistance", "Tipo de asistencia"],
  details: ["Tell us about your request (optional)", "أخبرنا عن طلبك (اختياري)", "Parlez-nous de votre demande (facultatif)", "Cuéntanos sobre tu solicitud (opcional)"],
  relative: ["Relationship to the relative abroad", "صلة القرابة بالشخص المقيم في الخارج", "Lien avec le proche à l’étranger", "Parentesco con el familiar en el extranjero"],
  legacy: ["Other service", "خدمة أخرى", "Autre service", "Otro servicio"],
  searchCountry: ["Search for a country", "ابحث عن بلد", "Rechercher un pays", "Busca un país"],
  noCountry: ["No country matches your search.", "لا يوجد بلد يطابق بحثك.", "Aucun pays ne correspond à votre recherche.", "Ningún país coincide con tu búsqueda."],
  clearSearch: ["Clear search", "مسح البحث", "Effacer la recherche", "Borrar búsqueda"],
  agreed: ["Yes", "نعم", "Oui", "Sí"],
  countries: ["Countries", "البلدان", "Pays", "Países"],
} satisfies Record<string, Text>;

const goals = {
  work: ["Work", "العمل", "Travail", "Trabajo"],
  study: ["Study", "الدراسة", "Études", "Estudios"],
  family: ["Family", "العائلة", "Famille", "Familia"],
  other: ["Another reason", "سبب آخر", "Autre motif", "Otro motivo"],
  unsure: ["I’m not sure yet", "لم أحدد بعد", "Je ne sais pas encore", "Aún no lo sé"],
} satisfies Record<string, Text>;

const contacts = {
  whatsapp: ["WhatsApp", "واتساب", "WhatsApp", "WhatsApp"],
  phone: ["Phone call", "مكالمة هاتفية", "Appel téléphonique", "Llamada"],
  email: ["Email", "البريد الإلكتروني", "E-mail", "Correo electrónico"],
} satisfies Record<string, Text>;

const timings = {
  month: ["Within a month", "خلال شهر", "D’ici un mois", "En menos de un mes"],
  quarter: ["In 1 to 3 months", "خلال شهر إلى 3 أشهر", "Dans 1 à 3 mois", "En 1 a 3 meses"],
  half: ["In 3 to 6 months", "خلال 3 إلى 6 أشهر", "Dans 3 à 6 mois", "En 3 a 6 meses"],
  later: ["Later", "لاحقاً", "Plus tard", "Más adelante"],
  unsure: ["No date yet", "لا يوجد تاريخ بعد", "Pas encore de date", "Aún sin fecha"],
} satisfies Record<string, Text>;

const options = (group: Record<string, Text>) => (l: Locale): Record<string, string> =>
  Object.fromEntries(Object.entries(group).map(([id, label]) => [id, translate(l, label)]));
export const contactOptions = options(contacts);
export const timingOptions = options(timings);

export const flowText = (l: Locale, key: keyof typeof copy) => translate(l, copy[key]);
export const goalOptions = (l: Locale): Record<string, string> =>
  Object.fromEntries(Object.entries(goals).map(([id, label]) => [id, translate(l, label)]));
