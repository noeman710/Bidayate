import type { Text } from "@/content/routes";

/** Copy for the header menus. Order: en, ar, fr, es. */
export const navigationCopy = {
  menuAllServices: ["All services", "كل الخدمات", "Tous les services", "Todos los servicios"],
  menuAllDestinations: ["All destinations", "كل الوجهات", "Toutes les destinations", "Todos los destinos"],
  menuAllResources: ["All resources", "كل الموارد", "Toutes les ressources", "Todos los recursos"],
  menuServicesTitle: ["Talk through your plans", "لنتحدث عن خططك", "Parlons de vos projets", "Hablemos de tus planes"],
  menuServicesCaption: ["Tell us what you need help with.", "أخبرنا بما تحتاج فيه إلى المساعدة.", "Dites-nous en quoi nous pouvons vous aider.", "Cuéntanos en qué necesitas ayuda."],
  menuPlacesTitle: ["Where would you like to go?", "إلى أين تود الذهاب؟", "Où souhaitez-vous aller ?", "¿Adónde te gustaría ir?"],
  menuPlacesCaption: ["Choose any country and tell us what you need.", "اختر أي بلد وأخبرنا بما تحتاجه.", "Choisissez le pays de votre choix et dites-nous ce dont vous avez besoin.", "Elige cualquier país y cuéntanos qué necesitas."],
  menuPlacesAction: ["Choose your country", "اختر بلدك", "Choisir votre pays", "Elegir tu país"],
  menuResourcesTitle: ["Prepare with confidence", "استعد بثقة", "Préparez-vous sereinement", "Prepárate con confianza"],
  menuResourcesCaption: ["Practical advice before you take the next step.", "نصائح عملية قبل أن تخطو خطوتك المقبلة.", "Des conseils pratiques avant de passer à l’étape suivante.", "Consejos prácticos antes de dar el siguiente paso."],
  menuResourcesAction: ["Browse guides", "تصفح الأدلة", "Parcourir les guides", "Explorar guías"],
  menuHighlights: ["Highlights", "مختارات", "À la une", "Destacados"],
} satisfies Record<string, Text>;
