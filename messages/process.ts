import type { Text } from "@/content/routes";

/** Home "How it works" section. */
export const processCopy = {
  processTitle: ["How it works", "كيف نساعدك", "Comment ça marche", "Cómo funciona"],
  processLead: ["A clear process from your first request to your next steps.", "مسار واضح من طلبك الأول إلى خطواتك المقبلة.", "Un parcours clair, de votre première demande jusqu’aux prochaines étapes.", "Un proceso claro desde tu primera solicitud hasta tus siguientes pasos."],
  processStart: ["Get started", "ابدأ الآن", "Commencer", "Empezar"],
  processProgress: ["Process steps", "مراحل العملية", "Étapes du processus", "Pasos del proceso"],
  processGoTo: ["Go to step", "انتقل إلى الخطوة", "Aller à l’étape", "Ir al paso"],

  processRequest: ["Tell us about your plans", "أخبرنا عن خططك", "Parlez-nous de vos projets", "Cuéntanos tus planes"],
  processRequestText: ["Choose your destination and tell us what you need. Complete a short request so our team can understand your situation.", "اختر وجهتك وأخبرنا بما تحتاجه. أكمل طلباً قصيراً ليتمكن فريقنا من فهم وضعك.", "Choisissez votre destination et dites-nous ce dont vous avez besoin. Complétez une courte demande pour que notre équipe comprenne votre situation.", "Elige tu destino y cuéntanos qué necesitas. Completa una solicitud breve para que nuestro equipo pueda entender tu situación."],
  processRequestAlt: ["Woman reading papers beside a laptop at home", "امرأة تقرأ أوراقاً بجانب حاسوب محمول في المنزل", "Femme lisant des papiers près d’un ordinateur portable chez elle", "Mujer leyendo papeles junto a un portátil en casa"],

  processReview: ["We review your request", "نراجع طلبك", "Nous étudions votre demande", "Revisamos tu solicitud"],
  processReviewText: ["Our team reviews the details you share and identifies the questions or information needed to guide you.", "يراجع فريقنا التفاصيل التي تشاركها ويحدد الأسئلة أو المعلومات اللازمة لإرشادك.", "Notre équipe examine les informations que vous partagez et repère les questions ou éléments nécessaires pour vous guider.", "Nuestro equipo revisa los datos que compartes e identifica las preguntas o la información necesarias para orientarte."],
  processReviewAlt: ["Two men discussing a document across a desk", "رجلان يناقشان وثيقة على مكتب", "Deux hommes discutant d’un document à un bureau", "Dos hombres comentando un documento en un escritorio"],

  processPrepare: ["Take the next step", "اتخذ الخطوة التالية", "Passez à l’étape suivante", "Da el siguiente paso"],
  processPrepareText: ["A team member contacts you to discuss your situation, what to prepare and the next steps.", "يتواصل معك أحد أعضاء الفريق لمناقشة وضعك وما ينبغي تحضيره والخطوات المقبلة.", "Un membre de l’équipe vous contacte pour discuter de votre situation, de ce qu’il faut préparer et des prochaines étapes.", "Una persona del equipo te contacta para hablar de tu situación, de lo que debes preparar y de los siguientes pasos."],
  processPrepareAlt: ["Woman at a desk with documents and a laptop", "امرأة على مكتب مع وثائق وحاسوب محمول", "Femme à un bureau avec des documents et un ordinateur portable", "Mujer en un escritorio con documentos y un portátil"],
} satisfies Record<string, Text>;
