import type { Text } from "@/content/routes";

/** Copy for the header menus. Order: en, ar, fr, es. */
export const navigationCopy = {
  menuAllServices: ["All services", "كل الخدمات", "Tous les services", "Todos los servicios"],
  menuAllDestinations: ["All destinations", "كل الوجهات", "Toutes les destinations", "Todos los destinos"],
  menuAllResources: ["All resources", "كل الموارد", "Toutes les ressources", "Todos los recursos"],
  menuServicesTitle: ["Talk through your plans", "لنتحدث عن خططك", "Parlons de vos projets", "Hablemos de tus planes"],
  menuServicesCaption: ["Tell us what you need help with.", "أخبرنا بما تحتاج فيه إلى المساعدة.", "Dites-nous en quoi nous pouvons vous aider.", "Cuéntanos en qué necesitas ayuda."],
  menuPlacesTitle: ["Where would you like to go?", "إلى أين ترغب في الذهاب؟", "Où souhaitez-vous aller ?", "¿Adónde te gustaría ir?"],
  menuPlacesCaption: ["Explore Europe, the UK, China, the US and more destinations worldwide.", "استكشف أوروبا والمملكة المتحدة والصين والولايات المتحدة ووجهات أخرى حول العالم.", "Découvrez l’Europe, le Royaume-Uni, la Chine, les États-Unis et d’autres destinations dans le monde.", "Explora Europa, el Reino Unido, China, Estados Unidos y otros destinos del mundo."],
  menuPlacesAction: ["View all destinations", "عرض جميع الوجهات", "Voir toutes les destinations", "Ver todos los destinos"],
  menuResourcesTitle: ["Prepare with confidence", "استعد بثقة", "Préparez-vous sereinement", "Prepárate con confianza"],
  menuResourcesCaption: ["Practical advice before you take the next step.", "نصائح عملية قبل أن تخطو خطوتك المقبلة.", "Des conseils pratiques avant de passer à l’étape suivante.", "Consejos prácticos antes de dar el siguiente paso."],
  menuResourcesAction: ["View all articles", "عرض جميع المقالات", "Voir tous les articles", "Ver todos los artículos"],
  menuHighlights: ["Highlights", "مختارات", "À la une", "Destacados"],
} satisfies Record<string, Text>;
