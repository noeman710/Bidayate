import { purposeOf, routeId, routes, title, translate, type Locale, type Text } from "./routes";

/**
 * Shared service registry. The hero, service overview, navigation, footer,
 * breadcrumbs and consultation form all read their categories from here.
 */

export type CategoryId = "visa" | "residency" | "digital";

/** Answers a consultation entry point can prefill. */
export type Intent = Partial<
  Record<"category" | "purpose" | "role" | "stage" | "location" | "tools" | "destination", string>
>;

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
  id,
  label,
  summary,
  route,
  intent: { category: "visa", purpose: id },
  published: true,
  ...extra,
});

export const registry: readonly [Category, ...Category[]] = [
  {
    id: "visa",
    travels: true,
    route: routeId.visas,
    label: [
      "Visa assistance",
      "المساعدة في إجراءات التأشيرات",
      "Accompagnement pour les visas",
      "Asistencia para visados",
    ],
    heading: [
      "Visa assistance worldwide",
      "المساعدة في إجراءات التأشيرات حول العالم",
      "Accompagnement pour les visas dans le monde",
      "Asistencia para visados en todo el mundo",
    ],
    description: [
      "Planning to travel, study, work or join family abroad? We help you understand the application process and prepare for your chosen destination.",
      "تخطط للسفر أو الدراسة أو العمل أو الالتحاق بالأسرة في الخارج؟ نساعدك على فهم مسار الطلب والاستعداد لوجهتك.",
      "Vous prévoyez de voyager, d’étudier, de travailler ou de rejoindre votre famille à l’étranger ? Nous vous aidons à comprendre la démarche et à préparer votre destination.",
      "¿Piensas viajar, estudiar, trabajar o reunirte con tu familia en el extranjero? Te ayudamos a entender el proceso de solicitud y a prepararte para el destino elegido.",
    ],
    photo: "traveler",
    offersTitle: [
      "Choose your reason for travelling",
      "اختر سبب سفرك",
      "Choisissez le motif de votre voyage",
      "Elige el motivo de tu viaje",
    ],
    links: [routeId.study, routeId.work, routeId.family],
    offers: [
      visa(
        "tourist",
        ["Tourist visa", "تأشيرة سياحية", "Visa touristique", "Visado de turismo"],
        [
          "Get guidance on preparing a tourist visa application for your destination.",
          "احصل على إرشاد لتحضير طلب تأشيرة سياحية لوجهتك.",
          "Soyez guidé pour préparer une demande de visa touristique selon votre destination.",
          "Recibe orientación para preparar una solicitud de visado de turismo según tu destino.",
        ],
      ),
      visa(
        purposeOf("study"),
        named(routeId.study),
        [
          "Prepare for your student visa application and the steps ahead.",
          "استعد لطلب تأشيرة الدراسة والخطوات المقبلة.",
          "Préparez votre demande de visa étudiant et les étapes à venir.",
          "Prepárate para tu solicitud de visado de estudios y los pasos siguientes.",
        ],
        7,
      ),
      visa(
        purposeOf("work"),
        named(routeId.work),
        [
          "Understand the visa process when you are preparing to work abroad.",
          "افهم مسار التأشيرة عندما تستعد للعمل في الخارج.",
          "Comprenez la démarche de visa lorsque vous préparez un départ pour travailler.",
          "Comprende el proceso de visado cuando te preparas para trabajar en el extranjero.",
        ],
        8,
      ),
      visa(
        "business",
        ["Business visa", "تأشيرة أعمال", "Visa d’affaires", "Visado de negocios"],
        [
          "Prepare for meetings and professional travel.",
          "استعد للاجتماعات والسفر المهني.",
          "Préparez vos réunions et déplacements professionnels.",
          "Prepara reuniones y viajes profesionales.",
        ],
      ),
      visa(
        purposeOf("family"),
        named(routeId.family),
        [
          "Get guidance on joining a family member abroad.",
          "احصل على إرشاد للالتحاق بأحد أفراد الأسرة في الخارج.",
          "Soyez guidé pour rejoindre un proche à l’étranger.",
          "Recibe orientación para reunirte con un familiar en el extranjero.",
        ],
        6,
      ),
      visa(
        "visitor",
        ["Visitor visa", "تأشيرة زيارة", "Visa visiteur", "Visado de visita"],
        [
          "Get guidance before visiting relatives or friends.",
          "احصل على إرشاد قبل زيارة الأقارب أو الأصدقاء.",
          "Soyez guidé avant de rendre visite à vos proches.",
          "Recibe orientación antes de visitar a familiares o amigos.",
        ],
      ),
      visa(
        "transit",
        ["Transit visa", "تأشيرة عبور", "Visa de transit", "Visado de tránsito"],
        [
          "Prepare for a journey that passes through another country.",
          "استعد لرحلة تمر عبر بلد آخر.",
          "Préparez un voyage qui passe par un autre pays.",
          "Prepara un viaje que pasa por otro país.",
        ],
      ),
      visa(
        purposeOf("entrepreneur"),
        named(routeId.entrepreneur),
        [
          "Get guidance on preparing for an entrepreneur visa or residency procedure abroad.",
          "احصل على إرشاد للتحضير لتأشيرة رائد أعمال أو إجراء إقامة في الخارج.",
          "Soyez guidé pour préparer un visa entrepreneur ou une démarche de séjour à l’étranger.",
          "Recibe orientación para preparar un visado de emprendedor o un trámite de residencia en el extranjero.",
        ],
        9,
        { contextual: true },
      ),
      visa(
        "other",
        ["Other visa request", "طلب تأشيرة آخر", "Autre demande de visa", "Otra solicitud de visado"],
        [
          "Tell us your destination, reason for travelling and current situation.",
          "أخبرنا بوجهتك وسبب السفر ووضعك الحالي.",
          "Indiquez votre destination, le motif du voyage et votre situation actuelle.",
          "Cuéntanos tu destino, el motivo del viaje y tu situación actual.",
        ],
      ),
    ],
  },
  {
    id: "residency",
    travels: true,
    route: routeId.residence,
    purpose: purposeOf("residence"),
    label: [
      "Residency assistance",
      "المساعدة في إجراءات الإقامة",
      "Accompagnement pour les démarches de séjour",
      "Asistencia para trámites de residencia",
    ],
    heading: [
      "Residence permit assistance",
      "المساعدة في تصريح الإقامة",
      "Accompagnement pour le titre de séjour",
      "Asistencia para el permiso de residencia",
    ],
    description: [
      "Get guidance when preparing for a residence permit, renewal or another residency-related request.",
      "احصل على إرشاد عند التحضير لتصريح إقامة أو تجديده أو طلب آخر مرتبط بالإقامة.",
      "Soyez guidé pour préparer un titre de séjour, un renouvellement ou une autre demande liée au séjour.",
      "Recibe orientación al preparar un permiso de residencia, una renovación u otra solicitud relacionada con la residencia.",
    ],
    photo: "newhome",
    offersTitle: [
      "Understand the procedure for your situation",
      "افهم الإجراء المناسب لوضعك",
      "Comprenez la démarche adaptée à votre situation",
      "Comprende el trámite para tu situación",
    ],
    links: [routeId.documents, routeId.followUp],
    offers: [
      {
        id: "application",
        published: true,
        intent: { category: "residency", purpose: purposeOf("residence"), stage: "first" },
        label: ["First application", "طلب أول", "Première demande", "Primera solicitud"],
        summary: [
          "Clarify the purpose of a first residency request and what to prepare.",
          "وضّح غرض طلب الإقامة الأول وما ينبغي تحضيره.",
          "Clarifiez l’objet d’une première demande de séjour et ce qu’il faut préparer.",
          "Aclara el motivo de una primera solicitud de residencia y qué preparar.",
        ],
      },
      {
        id: "renewal",
        published: true,
        intent: { category: "residency", purpose: purposeOf("residence"), stage: "renewal" },
        label: ["Renewal", "تجديد", "Renouvellement", "Renovación"],
        summary: [
          "Organize information about a renewal and any relevant dates.",
          "نظّم معلومات التجديد وأي تواريخ ذات صلة.",
          "Organisez les informations d’un renouvellement et les dates utiles.",
          "Organiza la información de una renovación y las fechas relevantes.",
        ],
      },
      {
        id: "documents",
        published: true,
        route: routeId.documents,
        label: named(routeId.documents),
        intent: { category: "residency", purpose: purposeOf("residence") },
        summary: [
          "Organize information and paperwork for your residency procedure.",
          "نظّم المعلومات والأوراق الخاصة بإجراء إقامتك.",
          "Organisez les informations et les documents de votre démarche de séjour.",
          "Organiza la información y los documentos de tu trámite de residencia.",
        ],
      },
      {
        id: "follow-up",
        published: true,
        route: routeId.followUp,
        label: named(routeId.followUp),
        intent: { category: "residency", purpose: purposeOf("residence") },
        summary: [
          "Organize information about a submitted application and the next steps.",
          "نظّم معلومات طلب مقدَّم والخطوات المقبلة.",
          "Organisez les informations d’une demande déjà déposée et les prochaines étapes.",
          "Organiza la información de una solicitud ya presentada y los siguientes pasos.",
        ],
      },
      // Awaiting client confirmation.
      {
        id: "family",
        published: false,
        label: ["Family residency", "الإقامة العائلية", "Séjour familial", "Residencia familiar"],
        summary: [
          "Residency linked to a family member.",
          "إقامة مرتبطة بأحد أفراد الأسرة.",
          "Séjour lié à un membre de la famille.",
          "Residencia vinculada a un familiar.",
        ],
      },
    ],
  },
  {
    id: "digital",
    travels: false,
    route: routeId.digitalization,
    purpose: purposeOf("digitalization"),
    label: ["Digital assistance", "المساعدة الرقمية", "Assistance numérique", "Asistencia digital"],
    heading: [
      "Administrative digitalization",
      "رقمنة الإجراءات الإدارية",
      "Numérisation administrative",
      "Digitalización administrativa",
    ],
    description: [
      "Get help moving from scattered paperwork to a clearer way of organizing documents and completing digital procedures.",
      "احصل على مساعدة للانتقال من أوراق متناثرة إلى طريقة أوضح لتنظيم الوثائق وإنجاز الإجراءات الرقمية.",
      "Faites-vous aider pour passer de documents dispersés à une façon plus claire d’organiser vos dossiers et d’accomplir vos démarches numériques.",
      "Recibe ayuda para pasar de papeles dispersos a una forma más clara de organizar documentos y completar trámites digitales.",
    ],
    help: [
      "Administrative work often involves online forms, files and information stored in different places. We help you understand the digital steps involved, organize your material and prepare for the procedure you need to complete.",
      "غالباً ما تشمل الأعمال الإدارية استمارات إلكترونية وملفات ومعلومات محفوظة في أماكن مختلفة. نساعدك على فهم الخطوات الرقمية وتنظيم موادك والتحضير للإجراء الذي تحتاج إلى إنجازه.",
      "Le travail administratif implique souvent des formulaires en ligne, des fichiers et des informations stockés à différents endroits. Nous vous aidons à comprendre les étapes numériques, à organiser vos documents et à préparer la démarche à accomplir.",
      "El trabajo administrativo suele implicar formularios en línea, archivos e información guardada en distintos sitios. Te ayudamos a entender los pasos digitales, organizar tu material y prepararte para el trámite que necesitas completar.",
    ],
    prepare: [
      [
        "Write down the administrative task and the stage you have reached.",
        "دوّن المهمة الإدارية والمرحلة التي وصلت إليها.",
        "Notez la tâche administrative et l’étape atteinte.",
        "Anota la tarea administrativa y la etapa en la que estás.",
      ],
      [
        "Note the information you have already organized.",
        "دوّن المعلومات التي نظّمتها بالفعل.",
        "Notez les informations déjà organisées.",
        "Anota la información que ya has organizado.",
      ],
      [
        "List questions or issues with the online procedure, and leave passwords and documents out of the form.",
        "اذكر الأسئلة أو الصعوبات في الإجراء الإلكتروني، ولا تُدرج كلمات المرور أو الوثائق في النموذج.",
        "Listez les questions ou difficultés liées à la démarche en ligne, sans mettre de mots de passe ni de documents dans le formulaire.",
        "Anota las preguntas o dificultades del trámite en línea y no incluyas contraseñas ni documentos en el formulario.",
      ],
    ],
    photo: "digital",
    offersTitle: [
      "What do you need help with?",
      "كيف يمكننا مساعدتك؟",
      "De quelle aide avez-vous besoin ?",
      "¿En qué necesitas ayuda?",
    ],
    links: [routeId.administration, routeId.appointments],
    // Offer ids are the "stage" answers of the digital consultation.
    offers: [
      {
        id: "paper",
        published: true,
        intent: { category: "digital", purpose: purposeOf("digitalization"), stage: "paper" },
        label: [
          "Organize digital documents",
          "تنظيم الوثائق الرقمية",
          "Organiser les documents numériques",
          "Organizar documentos digitales",
        ],
        summary: [
          "Organize digital documents and existing information.",
          "نظّم الوثائق الرقمية والمعلومات المتوفرة.",
          "Organisez les documents numériques et les informations existantes.",
          "Organiza documentos digitales e información existente.",
        ],
      },
      {
        id: "forms",
        published: true,
        intent: { category: "digital", purpose: purposeOf("digitalization"), stage: "forms" },
        label: ["Online forms", "الاستمارات الإلكترونية", "Formulaires en ligne", "Formularios en línea"],
        summary: [
          "Prepare information for online forms.",
          "حضّر المعلومات للاستمارات الإلكترونية.",
          "Préparez les informations des formulaires en ligne.",
          "Prepara la información para formularios en línea.",
        ],
      },
      {
        id: "admin",
        published: true,
        route: routeId.administration,
        intent: { category: "digital", purpose: purposeOf("digitalization"), stage: "admin" },
        label: named(routeId.administration),
        summary: [
          "Get help preparing documents, appointments or follow-up.",
          "احصل على مساعدة في تحضير الوثائق أو المواعيد أو المتابعة.",
          "Faites-vous aider pour préparer documents, rendez-vous ou suivi.",
          "Recibe ayuda para preparar documentos, citas o seguimiento.",
        ],
      },
      {
        id: "other",
        published: true,
        intent: { category: "digital", purpose: purposeOf("digitalization"), stage: "other" },
        label: ["Another digital need", "حاجة رقمية أخرى", "Autre besoin numérique", "Otra necesidad digital"],
        summary: [
          "Describe your request and we’ll tell you whether we can help.",
          "صف طلبك وسنخبرك إن كان بإمكاننا المساعدة.",
          "Décrivez votre demande et nous vous dirons si nous pouvons vous aider.",
          "Describe tu solicitud y te diremos si podemos ayudarte.",
        ],
      },
      // Awaiting client confirmation of the digitalization scope.
      {
        id: "solutions",
        published: false,
        route: routeId.digitalSolutions,
        label: named(routeId.digitalSolutions),
        intent: { category: "digital", purpose: purposeOf("digitalization"), stage: "solutions" },
        summary: [
          "Digital tools for everyday work.",
          "أدوات رقمية للعمل اليومي.",
          "Des outils numériques pour le travail quotidien.",
          "Herramientas digitales para el trabajo diario.",
        ],
      },
    ],
  },
];

/**
 * Earlier services kept reachable by their URL. Set published to list one
 * again in menus and in the general consultation form.
 */
export const legacyServices: readonly { route: number; published: boolean }[] = [
  { route: routeId.business, published: false },
  { route: routeId.businessSetup, published: true },
  { route: routeId.digitalSolutions, published: false },
];

export type Entry = { id: string; label: Text; preview: Text; photo: string; route: number; intent?: Intent };

export const categoryRoutes = registry.map((category) => category.route);
export const categoryById = (id?: string) => registry.find((category) => category.id === id);
export const categoryByRoute = (route: number) => registry.find((category) => category.route === route);
export const publishedOffers = (category: Category) => category.offers.filter((offer) => offer.published);
export const listedOffers = (category: Category) => publishedOffers(category).filter((offer) => !offer.contextual);
export const intentOf = (category: Category): Intent => ({ category: category.id, purpose: category.purpose });
export const isHidden = (route: number) => legacyServices.some((item) => item.route === route && !item.published);

/** Public page name. Category pages use the registry label. */
export function pageTitle(l: Locale, route: number) {
  const category = categoryByRoute(route);
  return category ? translate(l, category.label) : title(l, route);
}

/** Public breadcrumb parent. Every category sits directly under Services. */
export const pageParent = (route: number) => (categoryByRoute(route) ? routeId.services : routes[route][1]);

/** Category a consultation purpose belongs to. */
export function categoryOfPurpose(purpose?: string) {
  if (!purpose) return undefined;
  return registry.find(
    (category) =>
      category.purpose === purpose ||
      (!category.purpose && publishedOffers(category).some((offer) => offer.id === purpose)),
  );
}

const route = (id: CategoryId) => categoryById(id)!.route;
const photo = (id: CategoryId) => categoryById(id)!.photo;

/** Options of the retired homepage chooser, kept for future use. */
export const entries: readonly Entry[] = [
  {
    id: "visa",
    route: route("visa"),
    photo: photo("visa"),
    label: ["Apply for a visa", "التقدم بطلب تأشيرة", "Demander un visa", "Solicitar un visado"],
    preview: [
      "Find the visa type that fits your plans.",
      "اعثر على نوع التأشيرة المناسب لخططك.",
      "Trouvez le type de visa adapté à votre projet.",
      "Encuentra el tipo de visado para tus planes.",
    ],
  },
  {
    id: "study",
    route: routeId.study,
    photo: "campus",
    label: ["Study abroad", "الدراسة في الخارج", "Étudier à l’étranger", "Estudiar en el extranjero"],
    preview: [
      "Plan your next step, with or without an offer.",
      "خطط للخطوة المقبلة قبل القبول أو بعده.",
      "Préparez la suite, avant ou après l’admission.",
      "Planifica tus pasos antes o después de la admisión.",
    ],
  },
  {
    id: "work",
    route: routeId.work,
    photo: "workplace",
    label: ["Work abroad", "العمل في الخارج", "Travailler à l’étranger", "Trabajar en el extranjero"],
    preview: [
      "Sort out what to ask your employer.",
      "حدد ما تريد سؤاله للمشغّل.",
      "Préparez vos questions pour votre employeur.",
      "Prepara tus preguntas para la empresa.",
    ],
  },
  {
    id: "family",
    route: routeId.family,
    photo: "reunion",
    label: ["Join my family", "الالتحاق بعائلتي", "Rejoindre ma famille", "Reunirme con mi familia"],
    preview: [
      "See what you and your relative can prepare.",
      "اكتشف ما يمكنكما تحضيره معاً.",
      "Voyez ce que chacun peut préparer.",
      "Descubre qué podéis preparar juntos.",
    ],
  },
  {
    id: "residency",
    route: route("residency"),
    photo: photo("residency"),
    label: ["Apply for residency", "التقدم بطلب إقامة", "Demander un titre de séjour", "Solicitar la residencia"],
    preview: [
      "Understand your options and prepare your documents.",
      "افهم خياراتك وحضّر وثائقك.",
      "Comprenez vos options et préparez vos documents.",
      "Conoce tus opciones y prepara tus documentos.",
    ],
  },
  {
    id: "digital",
    route: route("digital"),
    photo: photo("digital"),
    label: [
      "Get digital assistance",
      "الحصول على مساعدة رقمية",
      "Obtenir une aide numérique",
      "Recibir asistencia digital",
    ],
    preview: [
      "Get support with your digital and administrative needs.",
      "احصل على الدعم في احتياجاتك الرقمية والإدارية.",
      "Soyez accompagné dans vos besoins numériques et administratifs.",
      "Recibe apoyo con tus necesidades digitales y administrativas.",
    ],
  },
  {
    id: "unsure",
    route: routeId.consultation,
    photo: "hero",
    intent: { category: "unsure", purpose: "unsure" },
    label: ["I’m not sure yet", "لم أحدد بعد", "Je ne sais pas encore", "Aún no lo sé"],
    preview: [
      "Tell us where you are starting from.",
      "أخبرنا من أين تريد البدء.",
      "Dites-nous où vous en êtes.",
      "Cuéntanos en qué punto estás.",
    ],
  },
];
