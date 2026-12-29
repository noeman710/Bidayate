import type { Text } from "@/content/routes";

/** Home service dial. */
export const dialCopy = {
  dialLabel: ["Choose a service", "اختر خدمة", "Choisir un service", "Elige un servicio"],
  dialPrevious: ["Previous service", "الخدمة السابقة", "Service précédent", "Servicio anterior"],
  dialNext: ["Next service", "الخدمة التالية", "Service suivant", "Servicio siguiente"],
  dialExplore: ["Explore", "استكشف", "Explorer", "Explorar"],

  dialStudy: ["Study abroad", "الدراسة في الخارج", "Étudier à l’étranger", "Estudiar en el extranjero"],
  dialStudyText: ["Student visa assistance", "المساعدة في تأشيرة الدراسة", "Assistance visa étudiant", "Asistencia con visado de estudiante"],
  dialStudyAlt: ["Students walking together across a university campus", "طلاب يمشون معاً في حرم جامعي", "Des étudiants traversent ensemble un campus universitaire", "Estudiantes caminando juntos por un campus universitario"],

  dialWork: ["Work abroad", "العمل في الخارج", "Travailler à l’étranger", "Trabajar en el extranjero"],
  dialWorkText: ["Work visa assistance", "المساعدة في تأشيرة العمل", "Assistance visa de travail", "Asistencia con visado de trabajo"],
  dialWorkAlt: ["Colleagues working together in a modern office", "زملاء يعملون معاً في مكتب حديث", "Des collègues travaillent ensemble dans un bureau moderne", "Compañeros trabajando juntos en una oficina moderna"],

  dialFamily: ["Join my family", "الالتحاق بعائلتي", "Rejoindre ma famille", "Reunirme con mi familia"],
  dialFamilyText: ["Family reunification", "لمّ الشمل العائلي", "Regroupement familial", "Reagrupación familiar"],
  dialFamilyAlt: ["A family sharing a joyful hug", "عائلة تتبادل عناقاً سعيداً", "Une famille réunie dans une étreinte joyeuse", "Una familia dándose un abrazo alegre"],

  dialTravel: ["Travel abroad", "السفر إلى الخارج", "Voyager à l’étranger", "Viajar al extranjero"],
  dialTravelText: ["Tourist and visitor visas", "تأشيرات السياحة والزيارة", "Visas touristique et visiteur", "Visados de turismo y visita"],
  dialTravelAlt: ["A smiling traveler holding her passport at the airport", "مسافرة مبتسمة تحمل جواز سفرها في المطار", "Une voyageuse souriante tient son passeport à l’aéroport", "Una viajera sonriente con su pasaporte en el aeropuerto"],

  dialResidency: ["Apply for residency", "التقدم بطلب إقامة", "Demander un titre de séjour", "Solicitar la residencia"],
  dialResidencyText: ["Residence permit assistance", "المساعدة في تصريح الإقامة", "Assistance titre de séjour", "Asistencia con permiso de residencia"],
  dialResidencyAlt: ["A couple unpacking boxes in their new home", "زوجان يفرغان الصناديق في منزلهما الجديد", "Un couple déballe des cartons dans son nouveau logement", "Una pareja desempacando cajas en su nuevo hogar"],

  dialDigital: ["Get digital assistance", "طلب مساعدة رقمية", "Obtenir une aide numérique", "Pedir asistencia digital"],
  dialDigitalText: ["Digital administrative support", "دعم إداري رقمي", "Accompagnement administratif numérique", "Apoyo administrativo digital"],
  dialDigitalAlt: ["A young woman helping an older man use a laptop", "شابة تساعد رجلاً مسناً على استخدام حاسوب محمول", "Une jeune femme aide un homme âgé à utiliser un ordinateur", "Una joven ayuda a un hombre mayor a usar un portátil"],

  dialUnsure: ["I’m not sure yet", "لم أحدد بعد", "Je ne sais pas encore", "Aún no lo sé"],
  dialUnsureText: ["Find the right service for you", "اعثر على الخدمة المناسبة لك", "Trouvez le service qui vous convient", "Encuentra el servicio adecuado para ti"],
  dialUnsureAlt: ["An advisor talking with a client at a table", "مستشارة تتحدث مع عميل على طاولة", "Une conseillère discute avec un client à une table", "Una asesora conversa con un cliente en una mesa"],
} satisfies Record<string, Text>;
