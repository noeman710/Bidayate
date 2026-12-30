import type { Text } from "@/content/routes";

/** Public sitemap and the page shown for missing addresses. */
export const sitemapCopy = {
  sitemapLead: ["Find your way around Bidayate and explore our services, destinations and helpful resources.", "تعرّف على أقسام بدايات واستكشف خدماتنا ووجهاتنا ومواردنا المفيدة.", "Repérez-vous sur Bidayate et explorez nos services, nos destinations et nos ressources utiles.", "Oriéntate en Bidayate y explora nuestros servicios, destinos y recursos útiles."],
  sitemapMain: ["Main pages", "الصفحات الرئيسية", "Pages principales", "Páginas principales"],
  sitemapArticles: ["Guides and articles", "أدلة ومقالات", "Guides et articles", "Guías y artículos"],
  sitemapLegal: ["Legal", "معلومات قانونية", "Informations légales", "Información legal"],
  sitemapQuestion: ["Need help finding the right service?", "هل تحتاج مساعدة في إيجاد الخدمة المناسبة؟", "Besoin d’aide pour trouver le bon service ?", "¿Necesitas ayuda para encontrar el servicio adecuado?"],
  sitemapHelp: ["Tell us about your situation so our team can discuss your next steps.", "أخبرنا عن وضعك ليتمكن فريقنا من مناقشة خطواتك المقبلة.", "Parlez-nous de votre situation pour que notre équipe puisse discuter de la suite.", "Cuéntanos tu situación para que nuestro equipo pueda comentar tus siguientes pasos."],

  lostTitle: ["A little off course", "خرجنا قليلاً عن المسار", "Un léger écart de route", "Un pequeño desvío"],
  lostLead: ["The page you’re looking for is unavailable. Let’s get you back on track.", "الصفحة التي تبحث عنها غير متاحة. لنعد بك إلى المسار الصحيح.", "La page que vous cherchez n’est pas disponible. Remettons-nous sur la bonne voie.", "La página que buscas no está disponible. Te ayudamos a retomar el camino."],
  lostHome: ["Back to home", "العودة إلى الرئيسية", "Retour à l’accueil", "Volver al inicio"],
  lostSitemap: ["Explore sitemap", "تصفح خريطة الموقع", "Consulter le plan du site", "Consultar el mapa del sitio"],
  lostAlt: ["Winding road through coastal hills beside the sea", "طريق متعرج عبر تلال ساحلية بجانب البحر", "Route sinueuse à travers des collines côtières au bord de la mer", "Carretera sinuosa entre colinas costeras junto al mar"],
} satisfies Record<string, Text>;
