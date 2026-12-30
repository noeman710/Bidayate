export const languages = { en: "English", ar: "العربية", fr: "Français", es: "Español" } as const;
export type Locale = keyof typeof languages;
export const locales = Object.keys(languages) as Locale[];
export type Text = readonly [string, string, string, string];
export function translate(locale: Locale, text: Text) {
  return text[locales.indexOf(locale)];
}
export const prefix = (l: Locale) => (l === "en" ? "" : "/" + l);
export function split(path: string[]) {
  const l = path[0] as Locale;
  const translated = locales.includes(l) && (l !== "en" || (path.length === 2 && path[1] === "404"));
  return { locale: translated ? l : ("en" as Locale), path: translated ? path.slice(1) : path };
}
/** Every page has a number. These names are the only way code should refer to it.
 * Service pages double as consultation purposes, so their numbers are stored in submissions: never renumber them. */
export const routeId = {
  home: 1,
  services: 2,
  visas: 3,
  administration: 4,
  business: 5,
  family: 6,
  study: 7,
  work: 8,
  entrepreneur: 9,
  residence: 10,
  documents: 11,
  appointments: 12,
  followUp: 13,
  businessSetup: 14,
  digitalization: 15,
  digitalSolutions: 16,
  destinations: 17,
  spain: 18,
  resources: 19,
  blog: 20,
  blogTopic: 21,
  article: 22,
  checklists: 23,
  checklist: 24,
  faq: 25,
  about: 26,
  contact: 27,
  consultation: 28,
  confirmation: 29,
  privacy: 30,
  terms: 31,
  notFound: 32,
  sitemap: 33,
  country: 34,
} as const;
type Route = [path: string, parent: number, ...Text];
/** Address, parent page, then the page name in every language. */
// prettier-ignore
export const routes:Record<number,Route>={
  1:['',0,'Home','الرئيسية','Accueil','Inicio'],
  2:['services',1,'Services','الخدمات','Services','Servicios'],
  3:['services/visas',2,'Visa assistance','المساعدة في إجراءات التأشيرات','Accompagnement pour les visas','Asistencia para visados'],
  4:['services/administration',2,'Digital and administrative assistance','المساعدة الرقمية والإدارية','Accompagnement numérique et administratif','Asistencia digital y administrativa'],
  5:['services/business',2,'Business and digital services','خدمات المقاولات والرقمنة','Entreprises et numérique','Empresas y servicios digitales'],
  6:['services/family-reunification',3,'Family reunification assistance','المساعدة في لمّ الشمل العائلي','Accompagnement pour le regroupement familial','Asistencia para la reagrupación familiar'],
  7:['services/student-visa',3,'Student visa assistance','المساعدة في تأشيرة الدراسة','Accompagnement pour le visa étudiant','Asistencia para visado de estudios'],
  8:['services/work-visa',3,'Work visa assistance','المساعدة في تأشيرة العمل','Accompagnement pour le visa de travail','Asistencia para visado de trabajo'],
  9:['services/entrepreneur-visa',3,'Entrepreneur visa assistance','المساعدة في تأشيرة رواد الأعمال','Accompagnement pour le visa entrepreneur','Asistencia para visado de emprendedor'],
  10:['services/residence-permits',3,'Residence permit assistance','المساعدة في تصريح الإقامة','Accompagnement pour le titre de séjour','Asistencia para el permiso de residencia'],
  11:['services/documents',4,'Document preparation assistance','المساعدة في إعداد الوثائق','Accompagnement pour la préparation des documents','Asistencia para la preparación de documentos'],
  12:['services/appointments',4,'Appointment guidance','الإرشاد حول المواعيد','Accompagnement pour les rendez-vous','Orientación para citas'],
  13:['services/follow-up',4,'Application follow-up assistance','المساعدة في متابعة الطلب','Accompagnement pour le suivi de dossier','Asistencia para el seguimiento de solicitudes'],
  14:['services/business-creation',2,'Business setup and legal steps','تأسيس المقاولات والإجراءات القانونية','Implantation et démarches juridiques','Implantación y trámites legales'],
  15:['services/digitalization',5,'Administrative digitalization','رقمنة الإجراءات الإدارية','Numérisation administrative','Digitalización administrativa'],
  16:['services/digital-solutions',5,'Digital solutions','حلول رقمية','Solutions numériques','Soluciones digitales'],
  17:['destinations',1,'Destinations','الوجهات','Destinations','Destinos'],
  18:['destinations/spain',17,'Spain','إسبانيا','Espagne','España'],
  19:['resources',1,'Resources','الموارد','Ressources','Recursos'],
  20:['blog',19,'Blog','المدونة','Blog','Blog'],
  21:['blog/category/:slug',20,'Topic','الموضوع','Thème','Tema'],
  22:['blog/:slug',21,'Article','مقال','Article','Artículo'],
  23:['checklists',19,'Document checklists','قوائم الوثائق','Listes de documents','Listas de documentos'],
  24:['checklists/:slug',23,'Preparation list','قائمة التحضير','Liste de préparation','Lista de preparación'],
  25:['faq',19,'Frequently asked questions','الأسئلة الشائعة','Questions fréquentes','Preguntas frecuentes'],
  26:['about',1,'About us','من نحن','À propos','Sobre nosotros'],
  27:['contact',1,'Contact','اتصل بنا','Contact','Contacto'],
  28:['consultation',1,'Request a consultation','اطلب استشارة','Demander une consultation','Solicitar una consulta'],
  29:['consultation/confirmation',28,'Your request','طلبك','Votre demande','Tu solicitud'],
  30:['privacy',1,'Privacy policy','سياسة الخصوصية','Politique de confidentialité','Política de privacidad'],
  31:['terms',1,'Terms and conditions','الشروط والأحكام','Conditions générales','Términos y condiciones'],
  32:['404',1,'Page not found','الصفحة غير موجودة','Page introuvable','Página no encontrada'],
  34:['destinations/:slug',17,'Destination','الوجهة','Destination','Destino'],
  33:['sitemap',1,'Sitemap','خريطة الموقع','Plan du site','Mapa del sitio']
};
export const topicIds: Record<string, number> = {
  family: routeId.family,
  study: routeId.study,
  business: routeId.businessSetup,
  work: routeId.work,
  residence: routeId.residence,
};
/** Header menu, in order. */
export const navigation: readonly number[] = [
  routeId.home,
  routeId.services,
  routeId.destinations,
  routeId.resources,
  routeId.about,
  routeId.contact,
];
/** Child pages listed under a parent page. */
export const groups: Record<number, number[]> = {
  [routeId.services]: [routeId.visas, routeId.administration, routeId.business],
  [routeId.visas]: [routeId.family, routeId.study, routeId.work, routeId.entrepreneur, routeId.residence],
  [routeId.administration]: [routeId.documents, routeId.appointments, routeId.followUp],
  [routeId.business]: [routeId.businessSetup, routeId.digitalization, routeId.digitalSolutions],
  [routeId.destinations]: [routeId.spain],
  [routeId.resources]: [routeId.blog, routeId.checklists, routeId.faq],
};
export const sitemapRoute = routeId.sitemap;
/** Shared page for every country without its own route. */
export const countryRoute = routeId.country;
/** A service as stored in a consultation request. */
export const purposeOf = (name: keyof typeof routeId) => String(routeId[name]);
/** Pages under /services/. */
export const isServicePage = (id: number) => routes[id]?.[0].startsWith("services/");
export function title(l: Locale, id: number): string {
  return String(routes[id][2 + locales.indexOf(l)]);
}
export function href(l: Locale, id: number, slug = "") {
  const path = routes[id][0].replace(":slug", slug);
  return prefix(l) + "/" + (path ? path + "/" : "");
}
export const slugOf = (id: number) => routes[id][0].split("/").at(-1)!;
export const match = (path: string[]) =>
  Number(
    Object.keys(routes).find((k) => {
      const pattern = routes[+k][0];
      return pattern.replace(":slug", path.at(-1) ?? "") === path.join("/");
    }),
  ) || 0;
