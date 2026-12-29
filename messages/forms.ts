import { translate, type Locale, type Text } from "@/content/routes";

/** Placeholders, guidance and validation for every form. Order: en, ar, fr, es. */
const copy = {
  // Markers
  required: ["Required", "مطلوب", "Obligatoire", "Obligatorio"],
  optional: ["Optional", "اختياري", "Facultatif", "Opcional"],

  // Labels used only inside forms
  roleLabel: ["Who are you completing this form for?", "لمن تملأ هذا النموذج؟", "Pour qui remplissez-vous ce formulaire ?", "¿Para quién rellenas este formulario?"],
  locationLabel: ["Appointment location", "مكان الموعد", "Lieu du rendez-vous", "Lugar de la cita"],
  toolsLabel: ["Tools in use now", "الأدوات المستخدمة حاليًا", "Outils utilisés actuellement", "Herramientas actuales"],
  detailsLabel: ["About your request", "تفاصيل طلبك", "Votre demande", "Sobre tu solicitud"],
  notesLabel: ["Additional information", "معلومات إضافية", "Informations complémentaires", "Información adicional"],
  profileHelperLabel: ["Current situation of the person you’re helping", "الوضع الحالي للشخص الذي تساعده", "Situation actuelle de la personne que vous aidez", "Situación actual de la persona a la que ayudas"],
  blogSearchLabel: ["Search the blog", "البحث في المدونة", "Rechercher dans le blog", "Buscar en el blog"],
  faqSearchLabel: ["Search questions", "البحث في الأسئلة", "Rechercher une question", "Buscar preguntas"],

  // Text placeholders
  namePlaceholder: ["e.g. Salma El Amrani", "مثال: سلمى العمراني", "Ex. : Salma El Amrani", "Ej.: Salma El Amrani"],
  emailPlaceholder: ["salma@example.com", "salma@example.com", "salma@example.com", "salma@example.com"],
  phonePlaceholder: ["+212 6XX XXX XXX", "+212 6XX XXX XXX", "+212 6XX XXX XXX", "+212 6XX XXX XXX"],
  locationPlaceholder: ["e.g. Laayoune", "مثال: العيون", "Ex. : Laâyoune", "Ej.: El Aaiún"],
  toolsPlaceholder: ["e.g. Spreadsheets and email", "مثال: جداول البيانات والبريد الإلكتروني", "Ex. : tableurs et e-mail", "Ej.: hojas de cálculo y correo"],
  blogSearch: ["Search articles…", "ابحث عن مقال…", "Rechercher un article…", "Buscar artículos…"],
  faqSearch: ["Search questions…", "ابحث عن سؤال…", "Rechercher une question…", "Buscar preguntas…"],

  // Select placeholders
  selectLanguage: ["Select your preferred language", "اختر لغتك المفضلة", "Choisissez votre langue", "Elige tu idioma preferido"],
  selectCategory: ["Select the service you need", "اختر الخدمة التي تحتاجها", "Choisissez le service souhaité", "Elige el servicio que necesitas"],
  selectVisaType: ["Select a visa type", "اختر نوع التأشيرة", "Choisissez un type de visa", "Elige un tipo de visado"],
  selectDestination: ["Select your destination", "اختر وجهتك", "Choisissez votre destination", "Elige tu destino"],
  searchCountry: ["Search for a country…", "ابحث عن دولة", "Rechercher un pays…", "Busca un país…"],
  selectVisa: ["Select yes, no or not sure", "اختر نعم أو لا أو لا أعرف", "Choisissez oui, non ou je ne sais pas", "Elige sí, no o no lo sé"],
  selectGoal: ["Select your reason for living there", "اختر سبب إقامتك هناك", "Choisissez le motif de votre séjour", "Elige el motivo de tu residencia"],
  selectProfile: ["Select your current situation", "اختر وضعك الحالي", "Choisissez votre situation actuelle", "Elige tu situación actual"],
  selectProfileHelper: ["Select their current situation", "اختر وضعه الحالي", "Choisissez sa situation actuelle", "Elige su situación actual"],
  selectAssistance: ["Select the type of assistance", "اختر نوع المساعدة", "Choisissez le type d’assistance", "Elige el tipo de asistencia"],
  selectStage: ["Select the stage you’re at", "اختر المرحلة التي وصلت إليها", "Choisissez l’étape où vous en êtes", "Elige la etapa en la que estás"],
  selectStage6: ["Select your relationship", "اختر صلة القرابة", "Choisissez le lien de parenté", "Elige el parentesco"],
  selectStage7: ["Select your admission stage", "اختر مرحلة القبول الدراسي", "Choisissez où en est l’admission", "Elige el estado de la admisión"],
  selectStage8: ["Select your work situation", "اختر وضعك المهني", "Choisissez votre situation professionnelle", "Elige tu situación laboral"],
  selectStage9: ["Select where the project will be", "اختر مكان المشروع", "Choisissez le lieu du projet", "Elige dónde estará el proyecto"],
  selectStage10: ["Select the type of residency request", "اختر نوع طلب الإقامة", "Choisissez le type de demande de séjour", "Elige el tipo de solicitud de residencia"],
  selectStage11: ["Select the document help you need", "اختر المساعدة المطلوبة في الوثائق", "Choisissez l’aide souhaitée", "Elige la ayuda que necesitas"],
  selectStage12: ["Select what you need guidance on", "اختر ما تحتاج فيه إلى إرشاد", "Choisissez le point à clarifier", "Elige en qué necesitas orientación"],
  selectStage13: ["Select your application status", "اختر حالة الطلب", "Choisissez l’état de la demande", "Elige el estado de la solicitud"],
  selectStage14: ["Select your business stage", "اختر مرحلة مشروعك", "Choisissez l’étape de votre projet", "Elige la etapa de tu negocio"],
  selectStage16: ["Select what to improve", "اختر ما تريد تحسينه", "Choisissez ce que vous voulez améliorer", "Elige qué quieres mejorar"],
  allTopics: ["All topics", "كل المواضيع", "Tous les thèmes", "Todos los temas"],
  allPurposes: ["All purposes", "كل الأغراض", "Tous les motifs", "Todos los motivos"],
  allRoles: ["Everyone", "الجميع", "Tout le monde", "Cualquier persona"],

  // Helper text
  helperHint: ["Enter your own name, email and phone number. We’ll contact you about this request.", "أدخل اسمك وبريدك الإلكتروني ورقم هاتفك أنت. سنتواصل معك بخصوص هذا الطلب.", "Indiquez vos propres nom, e-mail et téléphone. C’est vous que nous contacterons.", "Indica tu propio nombre, correo y teléfono. Contactaremos contigo sobre esta solicitud."],
  phoneHint: ["Include your country code.", "أضف رمز الاتصال الدولي لبلدك.", "Indiquez l’indicatif de votre pays.", "Incluye el prefijo de tu país."],
  languageHint: ["Choose the language you would like us to use when contacting you.", "اختر اللغة التي تفضل أن نتواصل معك بها.", "Choisissez la langue dans laquelle vous souhaitez être contacté.", "Elige el idioma en el que prefieres que te contactemos."],
  categoryHint: ["Not sure? Choose “I’m not sure yet” and we’ll guide you.", "غير متأكد؟ اختر «لم أحدد بعد» وسنرشدك.", "Vous hésitez ? Choisissez « Je ne sais pas encore » et nous vous guiderons.", "¿Tienes dudas? Elige «Aún no lo sé» y te orientaremos."],
  visaTypeHint: ["Pick the option closest to the reason for the trip.", "اختر الأقرب إلى سبب السفر.", "Choisissez l’option la plus proche du motif du voyage.", "Elige la opción más cercana al motivo del viaje."],
  destinationHint: ["Choose the country where you plan to travel or live.", "اختر الدولة التي تنوي السفر إليها أو العيش فيها.", "Choisissez le pays où vous prévoyez de voyager ou de vivre.", "Elige el país al que piensas viajar o en el que quieres vivir."],
  destinationHelperHint: ["Choose the country where they plan to travel or live.", "اختر الدولة التي ينوي هذا الشخص السفر إليها أو العيش فيها.", "Choisissez le pays où cette personne prévoit de voyager ou de vivre.", "Elige el país al que esa persona piensa viajar o en el que quiere vivir."],
  destinationStudyHint: ["Choose the country where the studies will take place.", "اختر الدولة التي ستتم فيها الدراسة.", "Choisissez le pays où se dérouleront les études.", "Elige el país donde se cursarán los estudios."],
  destinationWorkHint: ["Choose the country where the job will be.", "اختر الدولة التي يوجد فيها العمل.", "Choisissez le pays où se trouve l’emploi.", "Elige el país donde estará el trabajo."],
  destinationFamilyHint: ["Choose the country where the relative lives.", "اختر الدولة التي يقيم فيها القريب.", "Choisissez le pays où vit le proche.", "Elige el país donde vive el familiar."],
  destinationTransitHint: ["Choose the country the journey passes through.", "اختر الدولة التي ستمر بها الرحلة.", "Choisissez le pays de transit.", "Elige el país por el que pasa el viaje."],
  destinationResidencyHint: ["Choose the country where residency is needed.", "اختر الدولة التي تحتاج فيها إلى الإقامة.", "Choisissez le pays concerné par la demande de séjour.", "Elige el país en el que se necesita la residencia."],
  destinationOptionalHint: ["Leave this empty if you haven’t chosen a country.", "اترك هذا الحقل فارغًا إذا لم تختر دولة بعد.", "Laissez ce champ vide si vous n’avez pas encore choisi de pays.", "Déjalo vacío si aún no has elegido país."],
  goalHint: ["Choose the main reason for living in this country.", "اختر السبب الرئيسي للإقامة في هذه الدولة.", "Choisissez la raison principale de vivre dans ce pays.", "Elige el motivo principal para vivir en ese país."],
  assistanceHint: ["Choose the closest match. You can add details in the next step.", "اختر الأقرب إلى حاجتك. يمكنك إضافة التفاصيل في الخطوة التالية.", "Choisissez l’option la plus proche. Vous pourrez préciser à l’étape suivante.", "Elige la opción más parecida. Podrás dar detalles en el siguiente paso."],
  relativeHint: ["Choose who the relative abroad is to the applicant.", "حدد صلة القريب المقيم في الخارج بمقدم الطلب.", "Indiquez qui est le proche à l’étranger pour la personne concernée.", "Indica qué parentesco tiene el familiar en el extranjero con la persona solicitante."],
  locationHint: ["The city where you expect to attend.", "المدينة التي تتوقع الحضور فيها.", "La ville où vous pensez vous rendre.", "La ciudad en la que prevés acudir."],
  toolsHint: ["Name the tools only. Never share passwords.", "اذكر أسماء الأدوات فقط ولا تشارك كلمات المرور أبدًا.", "Indiquez seulement le nom des outils, jamais de mot de passe.", "Indica solo el nombre de las herramientas. Nunca compartas contraseñas."],

  // Step introductions that depend on earlier answers
  stepContact: ["How can the office reach you?", "كيف يمكن للمكتب التواصل معك؟", "Comment le bureau peut-il vous joindre ?", "¿Cómo podemos contactar contigo?"],
  stepProject: ["Tell us about your plans. You can change any selection.", "أخبرنا عن خططك. يمكنك تغيير أي اختيار.", "Parlez-nous de votre projet. Vous pouvez modifier chaque choix.", "Cuéntanos tus planes. Puedes cambiar cualquier opción."],
  stepProfileHelper: ["Tell us a little about the person you’re helping.", "أخبرنا قليلًا عن الشخص الذي تساعده.", "Parlez-nous un peu de la personne que vous aidez.", "Cuéntanos un poco sobre la persona a la que ayudas."],
  stepProfileSelf: ["Tell us a little about your current situation.", "أخبرنا قليلًا عن وضعك الحالي.", "Parlez-nous un peu de votre situation actuelle.", "Cuéntanos un poco sobre tu situación actual."],
  stepProfileDigital: ["Tell us about your situation and the task you need help with.", "أخبرنا عن وضعك والمهمة التي تحتاج فيها إلى المساعدة.", "Parlez-nous de votre situation et de la tâche à accomplir.", "Cuéntanos tu situación y la tarea en la que necesitas ayuda."],

  // Long answers by context
  notesPlaceholder: ["Tell us about your situation…", "أخبرنا المزيد عن وضعك", "Parlez-nous de votre situation…", "Cuéntanos más sobre tu situación…"],
  notesHint: ["Share anything that could help us understand your request.", "شاركنا أي معلومة قد تساعدنا على فهم طلبك.", "Partagez tout ce qui peut nous aider à comprendre votre demande.", "Comparte cualquier cosa que nos ayude a entender tu solicitud."],
  notesStudyPlaceholder: ["e.g. I’ve applied to a master’s program starting in September…", "مثال: تقدمت بطلب لماجستير يبدأ في سبتمبر…", "Ex. : j’ai postulé à un master qui commence en septembre…", "Ej.: he solicitado plaza en un máster que empieza en septiembre…"],
  notesStudyHint: ["Tell us about the study plans, such as the course and when it starts.", "أخبرنا عن خطط الدراسة، مثل التخصص وموعد البدء.", "Parlez-nous du projet d’études : la formation et sa date de début.", "Cuéntanos los planes de estudio, como el programa y cuándo empieza."],
  notesWorkPlaceholder: ["e.g. I have a job offer that starts in March…", "مثال: لدي عرض عمل يبدأ في مارس…", "Ex. : j’ai une offre d’emploi qui débute en mars…", "Ej.: tengo una oferta de trabajo que empieza en marzo…"],
  notesWorkHint: ["Mention the type of work and the expected start date.", "اذكر نوع العمل والموعد المتوقع للبدء.", "Précisez le type d’emploi et la date de début prévue.", "Indica el tipo de trabajo y la fecha prevista de inicio."],
  notesFamilyPlaceholder: ["e.g. We hope to live together again next year…", "مثال: نأمل أن نجتمع من جديد العام المقبل…", "Ex. : nous espérons nous retrouver l’an prochain…", "Ej.: esperamos volver a vivir juntos el año que viene…"],
  notesFamilyHint: ["Tell us who plans to move and roughly when.", "أخبرنا بمن ينوي الانتقال ومتى تقريبًا.", "Dites-nous qui prévoit de partir et à peu près quand.", "Cuéntanos quién piensa mudarse y cuándo aproximadamente."],
  notesTripPlaceholder: ["e.g. I’m planning a two-week trip this summer…", "مثال: أخطط لرحلة مدتها أسبوعان هذا الصيف…", "Ex. : je prévois un voyage de deux semaines cet été…", "Ej.: planeo un viaje de dos semanas este verano…"],
  notesTripHint: ["Mention the reason for the trip and the expected dates.", "اذكر سبب الرحلة والمواعيد المتوقعة.", "Précisez le motif du voyage et les dates prévues.", "Indica el motivo del viaje y las fechas previstas."],
  notesBusinessPlaceholder: ["e.g. I’m attending a trade fair for a week in May…", "مثال: سأحضر معرضًا تجاريًا لمدة أسبوع في مايو…", "Ex. : je participe à un salon professionnel en mai…", "Ej.: asistiré a una feria comercial una semana en mayo…"],
  notesProjectPlaceholder: ["e.g. I want to open a small design studio next year…", "مثال: أريد افتتاح استوديو تصميم صغير العام المقبل…", "Ex. : je souhaite ouvrir un petit studio de design l’an prochain…", "Ej.: quiero abrir un pequeño estudio de diseño el año que viene…"],
  notesProjectHint: ["Describe the business idea and when you hope to start.", "صف فكرة المشروع والموعد الذي تأمل البدء فيه.", "Décrivez votre idée d’entreprise et la date de lancement souhaitée.", "Describe la idea de negocio y cuándo esperas empezar."],
  notesResidencyPlaceholder: ["e.g. I plan to move abroad next spring and need a residence permit…", "مثال: أنوي الانتقال إلى الخارج الربيع المقبل وأحتاج إلى تصريح إقامة…", "Ex. : je compte m’installer à l’étranger au printemps et j’ai besoin d’un titre de séjour…", "Ej.: pienso mudarme al extranjero en primavera y necesito un permiso de residencia…"],
  notesRenewalPlaceholder: ["e.g. My residence permit expires in a few months…", "مثال: ينتهي تصريح إقامتي بعد بضعة أشهر…", "Ex. : mon titre de séjour expire dans quelques mois…", "Ej.: mi permiso de residencia caduca dentro de unos meses…"],
  notesResidencyHint: ["Tell us about the residency plans and any important dates.", "أخبرنا عن خطط الإقامة وأي مواعيد مهمة.", "Parlez-nous du projet de séjour et des dates importantes.", "Cuéntanos los planes de residencia y las fechas importantes."],
  notesAdminPlaceholder: ["e.g. I submitted my application last month and I’m still waiting…", "مثال: قدمت طلبي الشهر الماضي وما زلت أنتظر…", "Ex. : j’ai déposé ma demande le mois dernier et j’attends toujours…", "Ej.: presenté mi solicitud el mes pasado y sigo esperando…"],
  notesDigitalPlaceholder: ["e.g. I’d prefer to be contacted in the afternoon…", "مثال: أفضل أن تتواصلوا معي بعد الظهر…", "Ex. : je préfère être contacté l’après-midi…", "Ej.: prefiero que me contactéis por la tarde…"],
  notesDigitalHint: ["Add any deadline or the best time to reach you.", "أضف أي موعد نهائي أو أنسب وقت للتواصل معك.", "Ajoutez une échéance ou le meilleur moment pour vous joindre.", "Añade cualquier plazo o el mejor momento para contactarte."],
  detailsPlaceholder: ["Describe the procedure or task you need help with…", "صف الإجراء أو المهمة التي تحتاج فيها إلى المساعدة…", "Décrivez la démarche ou la tâche concernée…", "Describe el trámite o la tarea en la que necesitas ayuda…"],
  detailsPaperPlaceholder: ["e.g. I have several folders of invoices to organize…", "مثال: لدي عدة ملفات من الفواتير أريد تنظيمها…", "Ex. : j’ai plusieurs classeurs de factures à organiser…", "Ej.: tengo varias carpetas de facturas que organizar…"],
  detailsFormsPlaceholder: ["e.g. I get stuck halfway through an online registration form…", "مثال: أتوقف في منتصف استمارة تسجيل إلكترونية…", "Ex. : je bloque au milieu d’un formulaire d’inscription en ligne…", "Ej.: me atasco a mitad de un formulario de registro en línea…"],
  detailsAdminPlaceholder: ["e.g. I need help preparing for an administrative appointment…", "مثال: أحتاج إلى مساعدة في التحضير لموعد إداري…", "Ex. : j’ai besoin d’aide pour préparer un rendez-vous administratif…", "Ej.: necesito ayuda para preparar una cita administrativa…"],
  detailsHint: ["Explain what you’re trying to do and where you got stuck.", "اشرح ما تحاول إنجازه وأين واجهت صعوبة.", "Expliquez ce que vous essayez de faire et où vous bloquez.", "Explica qué intentas hacer y dónde te has atascado."],

  // Validation
  needRole: ["Tell us who this form is for to continue.", "حدد لمن هذا النموذج للمتابعة.", "Indiquez pour qui est ce formulaire pour continuer.", "Indica para quién es este formulario para continuar."],
  needName: ["Enter your full name to continue.", "أدخل اسمك الكامل للمتابعة.", "Saisissez votre nom complet pour continuer.", "Escribe tu nombre completo para continuar."],
  needEmail: ["Enter your email address to continue.", "أدخل بريدك الإلكتروني للمتابعة.", "Saisissez votre adresse e-mail pour continuer.", "Introduce tu correo electrónico para continuar."],
  needPhone: ["Enter your phone number to continue.", "أدخل رقم هاتفك للمتابعة.", "Saisissez votre numéro de téléphone pour continuer.", "Introduce tu número de teléfono para continuar."],
  needLanguage: ["Select your preferred language to continue.", "اختر لغتك المفضلة للمتابعة.", "Choisissez votre langue pour continuer.", "Elige tu idioma preferido para continuar."],
  needCategory: ["Select the service you need to continue.", "اختر الخدمة التي تحتاجها للمتابعة.", "Choisissez le service souhaité pour continuer.", "Elige el servicio que necesitas para continuar."],
  needVisaType: ["Select a visa type to continue.", "اختر نوع التأشيرة للمتابعة.", "Choisissez un type de visa pour continuer.", "Elige un tipo de visado para continuar."],
  needDestination: ["Select your destination to continue.", "اختر وجهتك للمتابعة.", "Choisissez votre destination pour continuer.", "Elige tu destino para continuar."],
  needVisa: ["Tell us whether there has been a visa before. “Not sure” is fine.", "أخبرنا إن سبق الحصول على تأشيرة. يمكنك اختيار «لا أعرف».", "Indiquez si un visa a déjà été obtenu. « Je ne sais pas » est accepté.", "Indica si ya ha habido un visado antes. Puedes elegir «No lo sé»."],
  needGoal: ["Select the purpose of residency to continue.", "اختر الغرض من الإقامة للمتابعة.", "Choisissez le motif du séjour pour continuer.", "Elige el motivo de la residencia para continuar."],
  needProfile: ["Select a current situation to continue.", "اختر الوضع الحالي للمتابعة.", "Choisissez une situation actuelle pour continuer.", "Elige una situación actual para continuar."],
  needAssistance: ["Select the type of assistance to continue.", "اختر نوع المساعدة للمتابعة.", "Choisissez le type d’assistance pour continuer.", "Elige el tipo de asistencia para continuar."],
  needRelative: ["Select the relationship to continue.", "اختر صلة القرابة للمتابعة.", "Choisissez le lien de parenté pour continuer.", "Elige el parentesco para continuar."],
  needStage: ["Select the answer that best fits your situation to continue.", "اختر الإجابة الأنسب لوضعك للمتابعة.", "Choisissez la réponse la plus adaptée pour continuer.", "Elige la respuesta que mejor encaje para continuar."],
  needConsent: ["Check this box to agree before sending your request.", "حدد هذا المربع للموافقة قبل إرسال طلبك.", "Cochez cette case pour donner votre accord avant l’envoi.", "Marca esta casilla para aceptar antes de enviar tu solicitud."],
  tooLong: ["Shorten this answer to {max} characters or fewer.", "اختصر هذه الإجابة إلى {max} حرفًا أو أقل.", "Raccourcissez cette réponse à {max} caractères maximum.", "Acorta esta respuesta a {max} caracteres como máximo."],
} satisfies Record<string, Text>;

export type FormKey = keyof typeof copy;
export const formCopy: Record<FormKey, Text> = copy;
export const formText = (l: Locale, key: FormKey) => translate(l, copy[key]);
export const isFormKey = (key: string): key is FormKey => Object.hasOwn(copy, key);
