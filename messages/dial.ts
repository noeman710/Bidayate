import type { Text } from "@/content/routes";

/** Home service dial. */
export const dialCopy = {
  dialLabel: ["What do you need help with?", "كيف يمكننا مساعدتك؟", "De quelle aide avez-vous besoin ?", "¿En qué necesitas ayuda?"],
  dialPrevious: ["Previous", "السابق", "Précédent", "Anterior"],
  dialNext: ["Next", "التالي", "Suivant", "Siguiente"],
  dialExplore: ["Explore", "استكشف", "Explorer", "Explorar"],

  dialStudy: ["Study abroad", "الدراسة في الخارج", "Étudier à l’étranger", "Estudiar en el extranjero"],
  dialStudyText: ["Prepare for your student visa application.", "استعد لطلب تأشيرة الدراسة.", "Préparez votre demande de visa étudiant.", "Prepárate para tu solicitud de visado de estudios."],
  dialStudyAlt: ["Student in a yellow shirt holding folders outdoors", "طالبة بقميص أصفر تحمل ملفات في الهواء الطلق", "Étudiante en chemise jaune tenant des dossiers en plein air", "Estudiante con camisa amarilla sosteniendo carpetas al aire libre"],

  dialWork: ["Work abroad", "العمل في الخارج", "Travailler à l’étranger", "Trabajar en el extranjero"],
  dialWorkText: ["Understand the steps for your work visa.", "افهم خطوات تأشيرة العمل.", "Comprenez les étapes de votre visa de travail.", "Comprende los pasos de tu visado de trabajo."],
  dialWorkAlt: ["Man in a dark coat walking past city buildings", "رجل بمعطف داكن يسير قرب مبانٍ في المدينة", "Homme en manteau sombre marchant près d’immeubles en ville", "Hombre con abrigo oscuro caminando junto a edificios de la ciudad"],

  dialFamily: ["Join my family", "الالتحاق بعائلتي", "Rejoindre ma famille", "Reunirme con mi familia"],
  dialFamilyText: ["Get guidance on joining relatives abroad.", "احصل على إرشاد للالتحاق بأقاربك في الخارج.", "Soyez guidé pour rejoindre vos proches à l’étranger.", "Recibe orientación para reunirte con familiares en el extranjero."],
  dialFamilyAlt: ["Mother smiling as she embraces her child", "أم تبتسم وهي تعانق طفلها", "Mère souriante serrant son enfant dans ses bras", "Madre sonriente abrazando a su hijo"],

  dialTravel: ["Travel abroad", "السفر إلى الخارج", "Voyager à l’étranger", "Viajar al extranjero"],
  dialTravelText: ["Prepare for a tourist or visitor visa.", "استعد لتأشيرة سياحية أو تأشيرة زيارة.", "Préparez un visa touristique ou visiteur.", "Prepárate para un visado de turismo o visita."],
  dialTravelAlt: ["Smiling traveler with a suitcase and passport", "مسافرة مبتسمة مع حقيبة سفر وجواز سفر", "Voyageuse souriante avec une valise et un passeport", "Viajera sonriente con una maleta y un pasaporte"],

  dialResidency: ["Apply for residency", "التقدم بطلب إقامة", "Demander un titre de séjour", "Solicitar la residencia"],
  dialResidencyText: ["Understand the residence process for your situation.", "افهم مسار الإقامة المناسب لوضعك.", "Comprenez la démarche de séjour adaptée à votre situation.", "Comprende el proceso de residencia para tu situación."],
  dialResidencyAlt: ["Couple holding up keys among moving boxes", "زوجان يرفعان مفاتيح وسط صناديق الانتقال", "Couple montrant des clés au milieu de cartons de déménagement", "Pareja mostrando unas llaves entre cajas de mudanza"],

  dialDigital: ["Get digital assistance", "الحصول على مساعدة رقمية", "Obtenir une aide numérique", "Recibir asistencia digital"],
  dialDigitalText: ["Organize documents and online procedures.", "نظّم الوثائق والإجراءات الإلكترونية.", "Organisez vos documents et vos démarches en ligne.", "Organiza documentos y trámites en línea."],
  dialDigitalAlt: ["Woman working on a laptop at a desk", "امرأة تعمل على حاسوب محمول على مكتب", "Femme travaillant sur un ordinateur portable à un bureau", "Mujer trabajando con un portátil en un escritorio"],

  dialUnsure: ["I’m not sure yet", "لم أحدد بعد", "Je ne sais pas encore", "Aún no lo sé"],
  dialUnsureText: ["Tell us your plans and find the right starting point.", "أخبرنا بخططك واعثر على نقطة البداية المناسبة.", "Parlez-nous de vos projets et trouvez le bon point de départ.", "Cuéntanos tus planes y encuentra el punto de partida adecuado."],
  dialUnsureAlt: ["Smiling woman talking with a visitor at a desk", "امرأة مبتسمة تتحدث مع زائرة على مكتب", "Femme souriante échangeant avec une visiteuse à un bureau", "Mujer sonriente conversando con una visitante en un escritorio"],
} satisfies Record<string, Text>;
