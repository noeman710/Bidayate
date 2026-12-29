import { routes, title, translate, type Locale, type Text } from "./routes";

/**
 * Shared service registry. The hero, service overview, navigation, footer,
 * breadcrumbs and consultation form all read their categories from here.
 */

export type CategoryId = "visa" | "residency" | "digital";

/** Answers a consultation entry point can prefill. */
export type Intent = Partial<Record<"category" | "purpose" | "role" | "stage" | "location" | "tools" | "destination", string>>;

export type Offer = {
  id: string;
  label: Text;
  summary: Text;
  /** Existing detail page, when there is one. */
  route?: number;
  /** Prefilled consultation answers. Defaults to the category's own intent. */
  intent?: Intent;
  /** Unpublished offers stay configurable and are never shown. */
  published: boolean;
  /** Only offered when the visitor arrives from its own page. */
  contextual?: boolean;
};

export type Category = {
  id: CategoryId;
  route: number;
  label: Text;
  heading: Text;
  description: Text;
  photo: string;
  /** Whether requests in this category concern a destination country. */
  travels: boolean;
  /** Consultation purpose implied by the category. Absent when the visitor picks one. */
  purpose?: string;
  /** Heading of the offer list on the category page. */
  offersTitle: Text;
  offers: readonly Offer[];
  /** Existing pages listed beneath the category in menus. */
  links: readonly number[];
  /** Replaces the stored detail copy on the category page. The stored copy is kept. */
  help?: Text;
  prepare?: readonly Text[];
};

const named = (route: number) => routes[route].slice(2) as unknown as Text;

const visa = (id: string, label: Text, summary: Text, route?: number, extra: Partial<Offer> = {}): Offer => ({
  id, label, summary, route, intent: { category: "visa", purpose: id }, published: true, ...extra,
});

export const registry: readonly [Category, ...Category[]] = [
  {
    id: "visa",
    travels: true,
    route: 3,
    label: ["Visa assistance", "المساعدة في التأشيرات", "Assistance visa", "Asistencia con visados"],
    heading: ["Visa assistance worldwide", "مساعدة في التأشيرات حول العالم", "Assistance visa dans le monde entier", "Asistencia con visados en todo el mundo"],
    description: [
      "Get guidance for your visa application, from understanding the requirements to preparing your documents.",
      "احصل على إرشاد في طلب التأشيرة، من فهم المتطلبات إلى إعداد وثائقك.",
      "Soyez guidé dans votre demande de visa, de la compréhension des exigences à la préparation de vos documents.",
      "Recibe orientación para tu solicitud de visado, desde entender los requisitos hasta preparar tus documentos.",
    ],
    photo: "traveler",
    offersTitle: ["Choose your visa type", "اختر نوع التأشيرة", "Choisissez votre type de visa", "Elige tu tipo de visado"],
    links: [7, 8, 6],
    offers: [
      visa("tourist", ["Tourist visa", "تأشيرة سياحية", "Visa touristique", "Visado de turismo"],
        ["Prepare your application for a holiday abroad.", "حضّر طلبك لقضاء عطلة في الخارج.", "Préparez votre demande pour des vacances à l’étranger.", "Prepara tu solicitud para unas vacaciones en el extranjero."]),
      visa("7", named(7),
        ["Organize your application for studies abroad.", "نظّم طلبك للدراسة في الخارج.", "Organisez votre demande pour étudier à l’étranger.", "Organiza tu solicitud para estudiar en el extranjero."], 7),
      visa("8", named(8),
        ["Get ready to apply for work abroad.", "استعد لتقديم طلب للعمل في الخارج.", "Préparez-vous à demander un visa pour travailler à l’étranger.", "Prepárate para solicitar un visado de trabajo en el extranjero."], 8),
      visa("business", ["Business visa", "تأشيرة أعمال", "Visa d’affaires", "Visado de negocios"],
        ["Prepare for meetings and professional travel.", "استعد للاجتماعات والسفر المهني.", "Préparez vos réunions et déplacements professionnels.", "Prepara reuniones y viajes profesionales."]),
      visa("6", named(6),
        ["Plan the steps to join your family.", "خطط لخطوات الالتحاق بعائلتك.", "Préparez les étapes pour rejoindre votre famille.", "Planifica los pasos para reunirte con tu familia."], 6),
      visa("visitor", ["Visitor visa", "تأشيرة زيارة", "Visa visiteur", "Visado de visita"],
        ["Get guidance before visiting relatives or friends.", "احصل على إرشاد قبل زيارة الأقارب أو الأصدقاء.", "Soyez guidé avant de rendre visite à vos proches.", "Recibe orientación antes de visitar a familiares o amigos."]),
      visa("transit", ["Transit visa", "تأشيرة عبور", "Visa de transit", "Visado de tránsito"],
        ["Prepare for a journey that passes through another country.", "استعد لرحلة تمر عبر بلد آخر.", "Préparez un voyage qui passe par un autre pays.", "Prepara un viaje que pasa por otro país."]),
      visa("9", named(9),
        ["Discuss a business project in Spain.", "ناقش مشروعاً تجارياً في إسبانيا.", "Parlez d’un projet d’entreprise en Espagne.", "Consulta sobre un proyecto empresarial en España."], 9,
        { contextual: true }),
      visa("other", ["Other visa application", "طلب تأشيرة آخر", "Autre demande de visa", "Otra solicitud de visado"],
        ["Tell us about your plans and we’ll look at them with you.", "أخبرنا بخططك وسنراجعها معك.", "Parlez-nous de votre projet, nous l’examinerons avec vous.", "Cuéntanos tus planes y los revisaremos contigo."]),
    ],
  },
  {
    id: "residency",
    travels: true,
    route: 10,
    purpose: "10",
    label: ["Residency assistance", "المساعدة في الإقامة", "Assistance séjour", "Asistencia con residencia"],
    heading: ["Support with your residency application", "مواكبة في طلب الإقامة", "Un accompagnement pour votre demande de séjour", "Apoyo con tu solicitud de residencia"],
    description: [
      "Understand your options and get assistance preparing the documents needed for your residency procedures.",
      "افهم الخيارات المتاحة لك واحصل على المساعدة في إعداد الوثائق اللازمة لإجراءات إقامتك.",
      "Comprenez vos options et soyez accompagné dans la préparation des documents nécessaires à vos démarches de séjour.",
      "Conoce tus opciones y recibe ayuda para preparar los documentos necesarios para tus trámites de residencia.",
    ],
    photo: "newhome",
    offersTitle: ["Where we can help", "مجالات المساعدة", "Nos domaines d’aide", "En qué podemos ayudarte"],
    links: [11, 13],
    offers: [
      {
        id: "application", published: true, intent: { category: "residency", purpose: "10", stage: "first" },
        label: ["Residency applications", "طلبات الإقامة", "Demandes de séjour", "Solicitudes de residencia"],
        summary: ["Talk through a first request and what to prepare.", "ناقش طلبك الأول وما ينبغي تحضيره.", "Parlez d’une première demande et de ce qu’il faut préparer.", "Habla de una primera solicitud y de qué preparar."],
      },
      {
        id: "renewal", published: true, intent: { category: "residency", purpose: "10", stage: "renewal" },
        label: ["Residency renewals", "تجديد الإقامة", "Renouvellements de séjour", "Renovaciones de residencia"],
        summary: ["Review your dates and what has changed since your last request.", "راجع تواريخك وما تغيّر منذ طلبك الأخير.", "Revoyez vos dates et ce qui a changé depuis votre dernière demande.", "Revisa tus fechas y lo que ha cambiado desde tu última solicitud."],
      },
      {
        id: "documents", published: true, route: 11, label: named(11), intent: { category: "residency", purpose: "10" },
        summary: ["Organize your documents before you apply.", "رتّب وثائقك قبل تقديم الطلب.", "Organisez vos documents avant de déposer votre demande.", "Organiza tus documentos antes de presentar la solicitud."],
      },
      {
        id: "follow-up", published: true, route: 13, label: named(13), intent: { category: "residency", purpose: "10" },
        summary: ["Prepare a clear question after you have applied.", "حضّر سؤالاً واضحاً بعد تقديم الطلب.", "Préparez une question claire après le dépôt de votre demande.", "Prepara una pregunta clara después de presentar la solicitud."],
      },
      // Awaiting client confirmation.
      {
        id: "family", published: false,
        label: ["Family residency", "الإقامة العائلية", "Séjour familial", "Residencia familiar"],
        summary: ["Residency linked to a family member.", "إقامة مرتبطة بأحد أفراد الأسرة.", "Séjour lié à un membre de la famille.", "Residencia vinculada a un familiar."],
      },
    ],
  },
  {
    id: "digital",
    travels: false,
    route: 15,
    purpose: "15",
    label: ["Digitalization", "الرقمنة", "Digitalisation", "Digitalización"],
    heading: ["Make your procedures simpler", "اجعل إجراءاتك أبسط", "Simplifiez vos démarches", "Simplifica tus trámites"],
    description: [
      "Get support with your digital and administrative needs.",
      "احصل على الدعم في احتياجاتك الرقمية والإدارية.",
      "Soyez accompagné dans vos besoins numériques et administratifs.",
      "Recibe apoyo con tus necesidades digitales y administrativas.",
    ],
    help: [
      "Tell us which procedure or digital task you need help with. We look at your situation together and explain how we can support you.",
      "أخبرنا بالإجراء أو المهمة الرقمية التي تحتاج فيها إلى المساعدة. نراجع وضعك معاً ونوضح كيف يمكننا دعمك.",
      "Dites-nous pour quelle démarche ou tâche numérique vous avez besoin d’aide. Nous examinons votre situation ensemble et vous expliquons comment nous pouvons vous accompagner.",
      "Cuéntanos en qué trámite o tarea digital necesitas ayuda. Revisamos juntos tu situación y te explicamos cómo podemos apoyarte.",
    ],
    prepare: [
      ["Write down the procedure or task you need help with.", "دوّن الإجراء أو المهمة التي تحتاج فيها إلى المساعدة.", "Notez la démarche ou la tâche pour laquelle vous avez besoin d’aide.", "Anota el trámite o la tarea en la que necesitas ayuda."],
      ["Note what you have already tried and where you got stuck.", "سجّل ما جربته من قبل وأين توقفت.", "Indiquez ce que vous avez déjà essayé et où vous êtes bloqué.", "Anota lo que ya has intentado y dónde te has atascado."],
      ["Keep any dates or deadlines in mind, and leave passwords and documents out of the form.", "تذكّر أي تواريخ أو آجال، ولا تُدرج كلمات المرور أو الوثائق في النموذج.", "Gardez en tête les dates et échéances, sans mettre de mots de passe ni de documents dans le formulaire.", "Ten presentes las fechas o plazos y no incluyas contraseñas ni documentos en el formulario."],
    ],
    photo: "digital",
    offersTitle: ["Type of assistance", "نوع المساعدة", "Type d’assistance", "Tipo de asistencia"],
    links: [4, 12],
    // Offer ids are the "stage" answers of the digital consultation.
    offers: [
      {
        id: "paper", published: true, intent: { category: "digital", purpose: "15", stage: "paper" },
        label: ["Organizing paper records", "تنظيم الملفات الورقية", "Classer les dossiers papier", "Organizar el archivo en papel"],
        summary: ["Put your records in order so they are easier to find.", "رتّب ملفاتك ليسهل العثور عليها.", "Mettez vos dossiers en ordre pour les retrouver facilement.", "Ordena tus archivos para encontrarlos con facilidad."],
      },
      {
        id: "forms", published: true, intent: { category: "digital", purpose: "15", stage: "forms" },
        label: ["Online forms", "الاستمارات الإلكترونية", "Formulaires en ligne", "Formularios en línea"],
        summary: ["Get guidance with forms you need to handle online.", "احصل على إرشاد في الاستمارات التي تتعامل معها عبر الإنترنت.", "Soyez guidé pour les formulaires à traiter en ligne.", "Recibe orientación con los formularios que debes gestionar en línea."],
      },
      {
        id: "admin", published: true, route: 4, intent: { category: "digital", purpose: "15", stage: "admin" },
        label: named(4),
        summary: ["Support with documents, appointments or follow-up.", "دعم في الوثائق أو المواعيد أو المتابعة.", "Un soutien pour vos documents, rendez-vous ou suivis.", "Apoyo con documentos, citas o seguimiento."],
      },
      {
        id: "other", published: true, intent: { category: "digital", purpose: "15", stage: "other" },
        label: ["Another digital need", "حاجة رقمية أخرى", "Autre besoin numérique", "Otra necesidad digital"],
        summary: ["Describe your request and we’ll tell you whether we can help.", "صف طلبك وسنخبرك إن كان بإمكاننا المساعدة.", "Décrivez votre demande et nous vous dirons si nous pouvons vous aider.", "Describe tu solicitud y te diremos si podemos ayudarte."],
      },
      // Awaiting client confirmation of the digitalization scope.
      {
        id: "solutions", published: false, route: 16, label: named(16),
        intent: { category: "digital", purpose: "15", stage: "solutions" },
        summary: ["Digital tools for everyday work.", "أدوات رقمية للعمل اليومي.", "Des outils numériques pour le travail quotidien.", "Herramientas digitales para el trabajo diario."],
      },
    ],
  },
];

/**
 * Earlier services kept reachable by their URL. Set published to list one
 * again in menus and in the general consultation form.
 */
export const legacyServices: readonly { route: number; published: boolean }[] = [
  { route: 5, published: false },
  { route: 14, published: false },
  { route: 16, published: false },
];

export type Entry = { id: string; label: Text; preview: Text; photo: string; route: number; intent?: Intent };

export const categoryRoutes = registry.map(category => category.route);
export const categoryById = (id?: string) => registry.find(category => category.id === id);
export const categoryByRoute = (route: number) => registry.find(category => category.route === route);
export const publishedOffers = (category: Category) => category.offers.filter(offer => offer.published);
export const listedOffers = (category: Category) => publishedOffers(category).filter(offer => !offer.contextual);
export const intentOf = (category: Category): Intent => ({ category: category.id, purpose: category.purpose });
export const isHidden = (route: number) => legacyServices.some(item => item.route === route && !item.published);

/** Public page name. Category pages use the registry label. */
export function pageTitle(l: Locale, route: number) {
  const category = categoryByRoute(route);
  return category ? translate(l, category.label) : title(l, route);
}

/** Public breadcrumb parent. Every category sits directly under Services. */
export const pageParent = (route: number) => (categoryByRoute(route) ? 2 : routes[route][1]);

/** Category a consultation purpose belongs to. */
export function categoryOfPurpose(purpose?: string) {
  if (!purpose) return undefined;
  return registry.find(category => category.purpose === purpose
    || (!category.purpose && publishedOffers(category).some(offer => offer.id === purpose)));
}

const route = (id: CategoryId) => categoryById(id)!.route;
const photo = (id: CategoryId) => categoryById(id)!.photo;

/** Options of the retired homepage chooser, kept for future use. */
export const entries: readonly Entry[] = [
  {
    id: "visa", route: route("visa"), photo: photo("visa"),
    label: ["Apply for a visa", "التقدم بطلب تأشيرة", "Demander un visa", "Solicitar un visado"],
    preview: ["Find the visa type that fits your plans.", "اعثر على نوع التأشيرة المناسب لخططك.", "Trouvez le type de visa adapté à votre projet.", "Encuentra el tipo de visado para tus planes."],
  },
  {
    id: "study", route: 7, photo: "campus",
    label: ["Study abroad", "الدراسة في الخارج", "Étudier à l’étranger", "Estudiar en el extranjero"],
    preview: ["Plan your next step, with or without an offer.", "خطط للخطوة المقبلة قبل القبول أو بعده.", "Préparez la suite, avant ou après l’admission.", "Planifica tus pasos antes o después de la admisión."],
  },
  {
    id: "work", route: 8, photo: "workplace",
    label: ["Work abroad", "العمل في الخارج", "Travailler à l’étranger", "Trabajar en el extranjero"],
    preview: ["Sort out what to ask your employer.", "حدد ما تريد سؤاله للمشغّل.", "Préparez vos questions pour votre employeur.", "Prepara tus preguntas para la empresa."],
  },
  {
    id: "family", route: 6, photo: "reunion",
    label: ["Join my family", "الالتحاق بعائلتي", "Rejoindre ma famille", "Reunirme con mi familia"],
    preview: ["See what you and your relative can prepare.", "اكتشف ما يمكنكما تحضيره معاً.", "Voyez ce que chacun peut préparer.", "Descubre qué podéis preparar juntos."],
  },
  {
    id: "residency", route: route("residency"), photo: photo("residency"),
    label: ["Apply for residency", "التقدم بطلب إقامة", "Demander un titre de séjour", "Solicitar la residencia"],
    preview: ["Understand your options and prepare your documents.", "افهم خياراتك وحضّر وثائقك.", "Comprenez vos options et préparez vos documents.", "Conoce tus opciones y prepara tus documentos."],
  },
  {
    id: "digital", route: route("digital"), photo: photo("digital"),
    label: ["Get digital assistance", "الحصول على مساعدة رقمية", "Obtenir une aide numérique", "Recibir asistencia digital"],
    preview: ["Get support with your digital and administrative needs.", "احصل على الدعم في احتياجاتك الرقمية والإدارية.", "Soyez accompagné dans vos besoins numériques et administratifs.", "Recibe apoyo con tus necesidades digitales y administrativas."],
  },
  {
    id: "unsure", route: 28, photo: "hero", intent: { category: "unsure", purpose: "unsure" },
    label: ["I’m not sure yet", "لم أحدد بعد", "Je ne sais pas encore", "Aún no lo sé"],
    preview: ["Tell us where you are starting from.", "أخبرنا من أين تريد البدء.", "Dites-nous où vous en êtes.", "Cuéntanos en qué punto estás."],
  },
];
