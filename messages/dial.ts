import type { Text } from "@/content/routes";

/** Home service dial. */
export const dialCopy = {
  dialLabel: ["What do you need help with?", "كيف يمكننا مساعدتك؟", "De quelle aide avez-vous besoin ?", "¿En qué necesitas ayuda?"],
  dialPrevious: ["Previous", "السابق", "Précédent", "Anterior"],
  dialNext: ["Next", "التالي", "Suivant", "Siguiente"],
  dialExplore: ["Explore", "استكشف", "Explorer", "Explorar"],

  dialStudy: ["Study abroad", "الدراسة في الخارج", "Étudier à l’étranger", "Estudiar en el extranjero"],
  dialStudyText: ["Prepare for your student visa application.", "استعد لطلب تأشيرة الدراسة.", "Préparez votre demande de visa étudiant.", "Prepárate para tu solicitud de visado de estudios."],
  dialStudyAlt: ["Young student holding a notebook on a university campus", "طالبة شابة تحمل دفتراً في حرم جامعي", "Jeune étudiante tenant un carnet sur un campus universitaire", "Estudiante joven con un cuaderno en un campus universitario"],

  dialWork: ["Work abroad", "العمل في الخارج", "Travailler à l’étranger", "Trabajar en el extranjero"],
  dialWorkText: ["Understand the steps for your work visa.", "افهم خطوات تأشيرة العمل.", "Comprenez les étapes de votre visa de travail.", "Comprende los pasos de tu visado de trabajo."],
  dialWorkAlt: ["Professional walking outside a modern office building", "مهني يسير أمام مبنى مكاتب حديث", "Professionnel marchant devant un immeuble de bureaux moderne", "Profesional caminando frente a un edificio de oficinas moderno"],

  dialFamily: ["Join my family", "الالتحاق بعائلتي", "Rejoindre ma famille", "Reunirme con mi familia"],
  dialFamilyText: ["Get guidance on joining relatives abroad.", "احصل على إرشاد للالتحاق بأقاربك في الخارج.", "Soyez guidé pour rejoindre vos proches à l’étranger.", "Recibe orientación para reunirte con familiares en el extranjero."],
  dialFamilyAlt: ["Three family members embracing in a bright terminal", "ثلاثة أفراد من الأسرة يتعانقون في صالة مضيئة", "Trois membres d’une famille s’embrassent dans un terminal lumineux", "Tres familiares se abrazan en una terminal luminosa"],

  dialTravel: ["Travel abroad", "السفر إلى الخارج", "Voyager à l’étranger", "Viajar al extranjero"],
  dialTravelText: ["Prepare for a tourist or visitor visa.", "استعد لتأشيرة سياحية أو تأشيرة زيارة.", "Préparez un visa touristique ou visiteur.", "Prepárate para un visado de turismo o visita."],
  dialTravelAlt: ["Traveler walking through a bright airport with a suitcase", "مسافر يسير في مطار مضيء مع حقيبة سفر", "Voyageur traversant un aéroport lumineux avec une valise", "Viajero caminando por un aeropuerto luminoso con una maleta"],

  dialResidency: ["Apply for residency", "التقدم بطلب إقامة", "Demander un titre de séjour", "Solicitar la residencia"],
  dialResidencyText: ["Understand the residence process for your situation.", "افهم مسار الإقامة المناسب لوضعك.", "Comprenez la démarche de séjour adaptée à votre situation.", "Comprende el proceso de residencia para tu situación."],
  dialResidencyAlt: ["Couple standing together by the window of a new home", "زوجان يقفان معاً عند نافذة منزل جديد", "Couple debout ensemble près de la fenêtre d’un nouveau logement", "Pareja de pie junto a la ventana de un nuevo hogar"],

  dialDigital: ["Get digital assistance", "الحصول على مساعدة رقمية", "Obtenir une aide numérique", "Recibir asistencia digital"],
  dialDigitalText: ["Organize documents and online procedures.", "نظّم الوثائق والإجراءات الإلكترونية.", "Organisez vos documents et vos démarches en ligne.", "Organiza documentos y trámites en línea."],
  dialDigitalAlt: ["Woman working on a laptop at a desk", "امرأة تعمل على حاسوب محمول على مكتب", "Femme travaillant sur un ordinateur portable à un bureau", "Mujer trabajando con un portátil en un escritorio"],

  dialUnsure: ["I’m not sure yet", "لم أحدد بعد", "Je ne sais pas encore", "Aún no lo sé"],
  dialUnsureText: ["Tell us your plans and find the right starting point.", "أخبرنا بخططك واعثر على نقطة البداية المناسبة.", "Parlez-nous de vos projets et trouvez le bon point de départ.", "Cuéntanos tus planes y encuentra el punto de partida adecuado."],
  dialUnsureAlt: ["Visitor talking with an advisor at a table", "زائرة تتحدث مع مستشارة على طاولة", "Visiteuse discutant avec une conseillère à une table", "Visitante conversando con una asesora en una mesa"],
} satisfies Record<string, Text>;
