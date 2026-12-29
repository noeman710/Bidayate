import type { Text } from "@/content/routes";

/** Home "How it works" section. */
export const processCopy = {
  processTitle: ["How it works", "كيف نعمل", "Comment ça marche", "Cómo funciona"],
  processLead: ["Take the next step with clear guidance from our team.", "اتخذ خطوتك المقبلة بإرشاد واضح من فريقنا.", "Passez à l’étape suivante avec les conseils clairs de notre équipe.", "Da el siguiente paso con la orientación clara de nuestro equipo."],
  processStart: ["Get started", "ابدأ الآن", "Commencer", "Empezar"],
  processProgress: ["Process steps", "مراحل العملية", "Étapes du processus", "Pasos del proceso"],
  processGoTo: ["Go to step", "انتقل إلى الخطوة", "Aller à l’étape", "Ir al paso"],

  processRequest: ["Tell us about your plans", "حدثنا عن خططك", "Parlez-nous de vos projets", "Cuéntanos tus planes"],
  processRequestText: ["Choose your destination, explain what you need and submit your request online.", "اختر وجهتك واشرح ما تحتاجه وأرسل طلبك عبر الإنترنت.", "Choisissez votre destination, expliquez votre besoin et envoyez votre demande en ligne.", "Elige tu destino, explica lo que necesitas y envía tu solicitud en línea."],
  processRequestAlt: ["A woman wearing headphones types on her laptop", "امرأة ترتدي سماعات وتكتب على حاسوبها المحمول", "Une femme portant un casque écrit sur son ordinateur portable", "Una mujer con auriculares escribe en su portátil"],

  processReview: ["We review your situation", "نراجع وضعك", "Nous étudions votre situation", "Revisamos tu situación"],
  processReviewText: ["Our team reviews your information and helps you understand the available options.", "يراجع فريقنا معلوماتك ويساعدك على فهم الخيارات المتاحة.", "Notre équipe étudie vos informations et vous aide à comprendre les options possibles.", "Nuestro equipo revisa tu información y te ayuda a entender las opciones disponibles."],
  processReviewAlt: ["An advisor discusses documents with the same woman at a meeting table", "مستشارة تناقش وثائق مع المرأة نفسها على طاولة اجتماع", "Une conseillère discute de documents avec la même femme autour d’une table", "Una asesora comenta documentos con la misma mujer en una mesa de reuniones"],

  // Follow-up by phone or email is the confirmed channel in the project brief.
  processPrepare: ["Get guidance on your next steps", "احصل على إرشاد لخطواتك المقبلة", "Soyez guidé pour la suite", "Recibe orientación para tus próximos pasos"],
  processPrepareText: ["By phone or email, learn what to prepare and how to move forward with your application.", "عبر الهاتف أو البريد الإلكتروني، تعرّف على ما يجب تحضيره وكيف تمضي قدماً في طلبك.", "Par téléphone ou par courriel, découvrez quoi préparer et comment avancer dans votre demande.", "Por teléfono o correo electrónico, descubre qué preparar y cómo avanzar con tu solicitud."],
  processPrepareAlt: ["The same woman reads through papers at a desk by the window", "المرأة نفسها تقرأ أوراقاً على مكتب قرب النافذة", "La même femme parcourt des documents à un bureau près de la fenêtre", "La misma mujer revisa unos papeles en un escritorio junto a la ventana"],
} satisfies Record<string, Text>;
