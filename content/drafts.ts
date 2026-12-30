import { locales, type Locale } from "@/content/routes";
import type { Post } from "@/lib/backend/types";

type Draft = {
  slug: string;
  topic: "family" | "study" | "residence";
  cover: "family-preparation" | "student-preparation" | "digital-documents" | "visa-consultation";
  service: number;
  copy: Record<Locale, {
    title: string;
    description: string;
    sections: [heading: string, paragraph: string][];
  }>;
};

const alts: Record<Draft["cover"], Record<Locale, string>> = {
  "visa-consultation": { en: "Woman reviewing travel documents and notes beside a laptop", ar: "امرأة تراجع وثائق السفر وملاحظات بجانب حاسوب محمول", fr: "Une femme examine des documents de voyage et des notes près d’un ordinateur", es: "Una mujer revisa documentos de viaje y notas junto a un portátil" },
  "family-preparation": { en: "Family members planning together at a table", ar: "أفراد أسرة يخططون معاً حول طاولة", fr: "Des proches planifient ensemble autour d’une table", es: "Familiares planificando juntos en una mesa" },
  "student-preparation": { en: "University applicant working at a library table", ar: "متقدمة للدراسة الجامعية تعمل على طاولة في المكتبة", fr: "Une candidate universitaire travaille à une table de bibliothèque", es: "Una solicitante universitaria trabaja en una mesa de biblioteca" },
  "digital-documents": { en: "Hands organizing papers and a folder beside a laptop and smartphone", ar: "يدان ترتبان أوراقاً وملفاً بجانب حاسوب محمول وهاتف", fr: "Des mains rangent des papiers et un dossier près d’un ordinateur et d’un téléphone", es: "Unas manos ordenan papeles y una carpeta junto a un portátil y un teléfono" },
};

const sources: Record<Locale, string> = {
  en: "Editorial draft for client review. Check current official authority information before publication.",
  ar: "مسودة تحريرية لمراجعة العميل. راجع معلومات الجهة الرسمية الحالية قبل النشر.",
  fr: "Brouillon éditorial pour examen par le client. Vérifiez les informations actuelles de l’autorité officielle avant publication.",
  es: "Borrador editorial para revisión del cliente. Consulta la información vigente de la autoridad oficial antes de publicar.",
};

const drafts: Draft[] = [
  {
    slug: "how-to-prepare-for-your-first-visa-consultation",
    topic: "family",
    cover: "visa-consultation",
    service: 3,
    copy: {
      en: {
        title: "How to prepare for your first visa consultation",
        description: "Get your travel plans, questions and existing information organized before you speak with an advisor.",
        sections: [
          ["Start with where you want to go", "A visa consultation is easier when you can explain where you want to go, why you want to travel and what you have already prepared. You do not need to know every detail of the procedure before starting."],
          ["Note your destination and purpose", "Write down the country you have in mind and whether you are planning to visit, study, work, join a relative or settle there. If you are considering more than one destination, mention that in your request. It helps clarify where your plans are still flexible."],
          ["Gather an overview of your situation", "Note your planned dates, what you are currently doing professionally, and whether you have made any previous applications. If you already have an admission offer, job offer or another relevant document, record what it relates to. Keep sensitive documents private until a secure and appropriate way to share them is confirmed."],
          ["Write down your questions", "What is unclear about the process? What information do you still need? Are there dates, notices or official instructions you are trying to understand? A short list will help make your conversation more focused."],
          ["Check official information", "Before your consultation, check the relevant official authority’s current information. Visa procedures vary depending on the destination and individual circumstances. Tell Bidayate about your plans through the consultation form. Our team can review your request and discuss what to prepare next."],
        ],
      },
      ar: {
        title: "كيف تستعد لاستشارة التأشيرة الأولى",
        description: "نظّم خطط سفرك وأسئلتك والمعلومات المتوفرة قبل التحدث مع مستشار.",
        sections: [
          ["ابدأ بوجهتك", "تكون استشارة التأشيرة أسهل عندما تستطيع شرح وجهتك وسبب السفر وما حضّرته بالفعل. لا تحتاج إلى معرفة كل تفاصيل الإجراء قبل البدء."],
          ["دوّن الوجهة والغرض", "اكتب البلد الذي تفكر فيه وما إذا كنت تخطط للزيارة أو الدراسة أو العمل أو الالتحاق بقريب أو الاستقرار هناك. إذا كنت تفكر في أكثر من وجهة، فاذكر ذلك في طلبك."],
          ["اجمع نظرة على وضعك", "دوّن التواريخ المخططة ووضعك المهني الحالي وما إذا كنت قد قدّمت طلبات سابقة. إذا كان لديك عرض قبول أو عرض عمل، فسجّل ما يتعلق به. احتفظ بالوثائق الحساسة خاصة إلى أن يُؤكَّد أسلوب آمن لمشاركتها."],
          ["اكتب أسئلتك", "ما الذي لم يتضح في المسار؟ ما المعلومات التي ما زلت تحتاجها؟ هل هناك تواريخ أو إشعارات أو تعليمات رسمية تحاول فهمها؟ قائمة قصيرة تجعل الحديث أكثر تركيزاً."],
          ["راجع المعلومات الرسمية", "قبل الاستشارة، راجع المعلومات الحالية للجهة الرسمية المعنية. تختلف إجراءات التأشيرة حسب الوجهة والظروف الفردية. أخبر بدايات بخططك عبر نموذج الاستشارة ليراجع فريقنا طلبك ويناقش ما ينبغي تحضيره بعد ذلك."],
        ],
      },
      fr: {
        title: "Comment préparer votre première consultation visa",
        description: "Organisez vos projets de voyage, vos questions et les informations déjà disponibles avant de parler avec un conseiller.",
        sections: [
          ["Commencez par votre destination", "Une consultation visa est plus simple lorsque vous pouvez expliquer où vous souhaitez aller, pourquoi vous voulez voyager et ce que vous avez déjà préparé. Vous n’avez pas besoin de connaître chaque détail de la démarche avant de commencer."],
          ["Notez la destination et le motif", "Indiquez le pays envisagé et si vous prévoyez de visiter, d’étudier, de travailler, de rejoindre un proche ou de vous y installer. Si plusieurs destinations sont possibles, mentionnez-le dans votre demande."],
          ["Rassemblez un aperçu de votre situation", "Notez les dates prévues, votre activité actuelle et d’éventuelles demandes précédentes. Si vous avez déjà une offre d’admission ou d’emploi, indiquez à quoi elle se rapporte. Gardez les documents sensibles privés tant qu’un moyen sûr de les partager n’est pas confirmé."],
          ["Écrivez vos questions", "Qu’est-ce qui reste flou dans la démarche ? Quelles informations vous manquent encore ? Y a-t-il des dates, notifications ou consignes officielles à comprendre ? Une courte liste rend l’échange plus précis."],
          ["Vérifiez les informations officielles", "Avant la consultation, consultez les informations actuelles de l’autorité officielle compétente. Les démarches de visa varient selon la destination et la situation. Présentez vos projets à Bidayate via le formulaire de consultation. Notre équipe pourra examiner votre demande et discuter de la suite."],
        ],
      },
      es: {
        title: "Cómo preparar tu primera consulta de visado",
        description: "Organiza tus planes de viaje, preguntas e información disponible antes de hablar con un asesor.",
        sections: [
          ["Empieza por tu destino", "Una consulta de visado es más sencilla cuando puedes explicar adónde quieres ir, por qué quieres viajar y qué has preparado ya. No necesitas conocer cada detalle del trámite antes de empezar."],
          ["Anota el destino y el motivo", "Escribe el país que tienes en mente y si piensas visitar, estudiar, trabajar, reunirte con un familiar o instalarte allí. Si estás considerando más de un destino, menciónalo en tu solicitud."],
          ["Reúne un resumen de tu situación", "Anota las fechas previstas, tu actividad profesional actual y si has presentado solicitudes anteriores. Si ya tienes una oferta de admisión o de trabajo, registra a qué se refiere. Mantén los documentos sensibles en privado hasta que se confirme una forma segura de compartirlos."],
          ["Escribe tus preguntas", "¿Qué no está claro del proceso? ¿Qué información te falta? ¿Hay fechas, notificaciones o instrucciones oficiales que intentas entender? Una lista breve ayuda a centrar la conversación."],
          ["Consulta la información oficial", "Antes de la consulta, revisa la información vigente de la autoridad oficial correspondiente. Los trámites de visado varían según el destino y las circunstancias. Cuéntale a Bidayate tus planes en el formulario de consulta. Nuestro equipo puede revisar tu solicitud y comentar qué preparar después."],
        ],
      },
    },
  },
  {
    slug: "preparing-to-join-a-family-member-abroad",
    topic: "family",
    cover: "family-preparation",
    service: 6,
    copy: {
      en: {
        title: "Preparing to join a family member abroad",
        description: "Organize the information you and your relative may need to discuss before starting a family reunification request.",
        sections: [
          ["Describe the plans together", "Preparing to live closer to family is a meaningful decision, and it can involve information from more than one person. Start by working together to describe your plans clearly."],
          ["Identify who is moving", "Identify who intends to move and who is already living in the destination country. Discuss the relationship between you, your current circumstances and what you hope to achieve. Write down the country involved and any relevant travel or residence plans."],
          ["Keep two lists of questions", "Keep two lists of questions, one for the person who intends to move and another for the family member already abroad. Note which information each person already has and which items still need clarification. Use clear file names and keep documents in a secure location."],
          ["Keep official notices", "If you have received instructions from an official authority, keep a copy and record any date mentioned in the notice. Avoid relying on advice intended for someone whose circumstances are different from yours. The applicable procedure depends on the destination and your situation. Consult the official authority for the most current requirements."],
          ["Say who is preparing the request", "When you request guidance from Bidayate, tell us whether you are preparing to join a relative or helping a family member join you. This distinction helps us understand your starting point."],
        ],
      },
      ar: {
        title: "الاستعداد للالتحاق بأحد أفراد الأسرة في الخارج",
        description: "نظّم المعلومات التي قد تحتاج أنت وقريبك إلى مناقشتها قبل بدء طلب لمّ الشمل.",
        sections: [
          ["صفوا الخطط معاً", "الاستعداد للعيش أقرب إلى الأسرة قرار مهم، وقد يشمل معلومات من أكثر من شخص. ابدأوا بالعمل معاً لوصف الخطط بوضوح."],
          ["حدّدوا من سينتقل", "حدّدوا من ينوي الانتقال ومن يقيم بالفعل في بلد الوجهة. ناقشوا صلة القرابة وظروفكم الحالية وما تأملون تحقيقه. اكتبوا البلد المعني وأي خطط سفر أو إقامة ذات صلة."],
          ["احتفظوا بقائمتين للأسئلة", "احتفظوا بقائمتين، واحدة للشخص الذي ينوي الانتقال وأخرى للقريب المقيم في الخارج. دوّنوا المعلومات المتوفرة لدى كل شخص وما يزال يحتاج إلى توضيح. استخدموا أسماء ملفات واضحة واحفظوا الوثائق في مكان آمن."],
          ["احتفظوا بالإشعارات الرسمية", "إذا تلقيتم تعليمات من جهة رسمية، فاحتفظوا بنسخة وسجّلوا أي تاريخ مذكور. تجنّبوا الاعتماد على نصيحة وُجّهت لشخص تختلف ظروفه عن ظروفكم. يعتمد الإجراء على الوجهة ووضعكم. راجعوا الجهة الرسمية لأحدث المتطلبات."],
          ["وضّحوا من يحضّر الطلب", "عند طلب الإرشاد من بدايات، أخبرونا إن كنتم تستعدون للالتحاق بقريب أو تساعدون أحد أفراد الأسرة على الالتحاق بكم. هذا التمييز يساعدنا على فهم نقطة البداية."],
        ],
      },
      fr: {
        title: "Se préparer à rejoindre un proche à l’étranger",
        description: "Organisez les informations que vous et votre proche pourrez avoir à discuter avant une demande de regroupement familial.",
        sections: [
          ["Décrivez les projets ensemble", "Se préparer à vivre plus près de sa famille est une décision importante, et elle peut concerner les informations de plusieurs personnes. Commencez par décrire clairement vos projets ensemble."],
          ["Identifiez qui part", "Identifiez qui compte partir et qui vit déjà dans le pays de destination. Discutez du lien de parenté, de votre situation actuelle et de ce que vous souhaitez. Notez le pays concerné et les projets de voyage ou de séjour utiles."],
          ["Gardez deux listes de questions", "Gardez deux listes, l’une pour la personne qui compte partir et l’autre pour le proche déjà à l’étranger. Notez les informations déjà disponibles et celles encore à clarifier. Utilisez des noms de fichiers clairs et conservez les documents en lieu sûr."],
          ["Conservez les notifications officielles", "Si vous avez reçu des consignes d’une autorité officielle, gardez une copie et notez toute date mentionnée. Évitez de vous fier à des conseils destinés à une autre situation. La démarche dépend de la destination et de votre situation. Consultez l’autorité officielle pour les exigences actuelles."],
          ["Indiquez qui prépare la demande", "Lorsque vous demandez un accompagnement à Bidayate, dites-nous si vous préparez un départ pour rejoindre un proche ou si vous aidez un membre de votre famille à vous rejoindre."],
        ],
      },
      es: {
        title: "Prepararse para reunirse con un familiar en el extranjero",
        description: "Organiza la información que tú y tu familiar quizá debáis comentar antes de iniciar una solicitud de reagrupación familiar.",
        sections: [
          ["Describid los planes juntos", "Prepararse para vivir más cerca de la familia es una decisión importante y puede implicar información de más de una persona. Empezad describiendo los planes con claridad."],
          ["Identificad quién se muda", "Identificad quién piensa mudarse y quién ya vive en el país de destino. Comentad el parentesco, vuestra situación actual y lo que esperáis lograr. Anotad el país y cualquier plan de viaje o residencia relevante."],
          ["Guardad dos listas de preguntas", "Guardad dos listas, una para quien piensa mudarse y otra para el familiar que ya está en el extranjero. Anotad qué información tiene cada persona y qué falta por aclarar. Usad nombres de archivo claros y guardad los documentos en un lugar seguro."],
          ["Conservad las notificaciones oficiales", "Si habéis recibido instrucciones de una autoridad oficial, guardad una copia y anotad cualquier fecha mencionada. Evitad basaros en consejos pensados para otra situación. El trámite depende del destino y de vuestra situación. Consultad a la autoridad oficial los requisitos vigentes."],
          ["Indicad quién prepara la solicitud", "Cuando pidáis orientación a Bidayate, decidnos si os preparáis para reuniros con un familiar o si ayudáis a un familiar a reunirse con vosotros."],
        ],
      },
    },
  },
  {
    slug: "what-to-organize-before-a-student-visa-request",
    topic: "study",
    cover: "student-preparation",
    service: 7,
    copy: {
      en: {
        title: "What to organize before a student visa request",
        description: "Prepare a clear overview of your study plans, admission stage and questions before moving forward.",
        sections: [
          ["Start with your program and stage", "Your preparation for studying abroad starts with understanding your chosen program and the stage you have reached."],
          ["Track applications and offers", "If you are still exploring options, write down the countries and institutions you are considering. If you have already applied, keep track of the applications you have submitted. If an institution has offered you a place, organize the information about the program and its expected dates."],
          ["Describe support without sending private files", "Prepare a short overview of how you plan to support your studies. If another person is helping you, discuss the information they may need to provide once the relevant official requirements are known. Do not send private financial documents through an unsecured form."],
          ["Separate study questions from visa questions", "Keep questions about study plans separate from questions about the visa procedure. It is useful to clarify information with the educational institution and use official authority sources for application requirements. Procedures differ by country and circumstances. Check the relevant official sources for the current process."],
          ["Explain your starting point", "When requesting assistance from Bidayate, explain your destination, intended program, admission stage and the questions you would like to discuss."],
        ],
      },
      ar: {
        title: "ما الذي تنظّمه قبل طلب تأشيرة الدراسة",
        description: "حضّر نظرة واضحة على خطط الدراسة ومرحلة القبول والأسئلة قبل المتابعة.",
        sections: [
          ["ابدأ بالبرنامج والمرحلة", "يبدأ التحضير للدراسة في الخارج بفهم البرنامج الذي اخترته والمرحلة التي وصلت إليها."],
          ["تابع الطلبات وعروض القبول", "إذا كنت ما تزال تستكشف الخيارات، فدوّن البلدان والمؤسسات التي تفكر فيها. إذا قدّمت طلبات، فتابعها. إذا عرضت مؤسسة مكاناً، فنظّم معلومات البرنامج وتواريخه المتوقعة."],
          ["صف الدعم دون إرسال ملفات خاصة", "حضّر نظرة قصيرة على كيفية دعم دراستك. إذا كان شخص آخر يساعدك، فناقش المعلومات التي قد يحتاج إلى تقديمها بعد معرفة المتطلبات الرسمية. لا ترسل وثائق مالية خاصة عبر نموذج غير آمن."],
          ["افصل أسئلة الدراسة عن أسئلة التأشيرة", "افصل أسئلة خطط الدراسة عن أسئلة مسار التأشيرة. من المفيد توضيح المعلومات مع المؤسسة واستخدام مصادر الجهة الرسمية لمتطلبات الطلب. تختلف الإجراءات حسب البلد والظروف."],
          ["اشرح نقطة بدايتك", "عند طلب المساعدة من بدايات، اشرح وجهتك والبرنامج المقصود ومرحلة القبول والأسئلة التي تريد مناقشتها."],
        ],
      },
      fr: {
        title: "Que préparer avant une demande de visa étudiant",
        description: "Préparez un aperçu clair de vos projets d’études, de l’étape d’admission et de vos questions avant d’avancer.",
        sections: [
          ["Commencez par le programme et l’étape", "La préparation d’études à l’étranger commence par la compréhension du programme choisi et de l’étape atteinte."],
          ["Suivez les candidatures et les offres", "Si vous explorez encore des options, notez les pays et établissements envisagés. Si vous avez déjà candidaté, suivez les dossiers déposés. Si un établissement vous a proposé une place, organisez les informations du programme et les dates prévues."],
          ["Décrivez le financement sans envoyer de fichiers privés", "Préparez un court aperçu de la façon dont vous comptez financer vos études. Si une autre personne vous aide, discutez des informations qu’elle pourra fournir une fois les exigences officielles connues. N’envoyez pas de documents financiers privés via un formulaire non sécurisé."],
          ["Séparez les questions d’études et de visa", "Gardez les questions sur le projet d’études séparées de celles sur la démarche de visa. Clarifiez les informations auprès de l’établissement et utilisez les sources officielles pour les exigences. Les démarches diffèrent selon le pays et la situation."],
          ["Expliquez votre point de départ", "Lorsque vous demandez l’aide de Bidayate, indiquez la destination, le programme, l’étape d’admission et les questions à discuter."],
        ],
      },
      es: {
        title: "Qué organizar antes de una solicitud de visado de estudios",
        description: "Prepara un resumen claro de tus planes de estudio, la etapa de admisión y tus preguntas antes de avanzar.",
        sections: [
          ["Empieza por el programa y la etapa", "La preparación para estudiar en el extranjero empieza por entender el programa elegido y la etapa en la que estás."],
          ["Sigue las solicitudes y las ofertas", "Si aún estás explorando opciones, anota los países e instituciones que consideras. Si ya has solicitado plaza, sigue las solicitudes enviadas. Si una institución te ha ofrecido plaza, organiza la información del programa y las fechas previstas."],
          ["Describe el apoyo sin enviar archivos privados", "Prepara un resumen breve de cómo piensas sostener tus estudios. Si otra persona te ayuda, comentad la información que quizá deba aportar cuando se conozcan los requisitos oficiales. No envíes documentos financieros privados a través de un formulario no seguro."],
          ["Separa las preguntas de estudio y de visado", "Mantén las preguntas sobre el plan de estudios separadas de las del trámite de visado. Conviene aclarar información con la institución y usar fuentes oficiales para los requisitos. Los trámites varían según el país y las circunstancias."],
          ["Explica tu punto de partida", "Cuando pidas asistencia a Bidayate, explica tu destino, el programa previsto, la etapa de admisión y las preguntas que quieres comentar."],
        ],
      },
    },
  },
  {
    slug: "a-simpler-way-to-organize-your-administrative-documents",
    topic: "residence",
    cover: "digital-documents",
    service: 15,
    copy: {
      en: {
        title: "A simpler way to organize your administrative documents",
        description: "Create a clear system for managing your information and preparing for online procedures.",
        sections: [
          ["Name the task first", "Administrative tasks can become difficult when documents are stored in different folders, messages and devices. A simple way to organize information can help you understand what you already have and what still needs attention."],
          ["Create one folder for the procedure", "Begin with the purpose of the procedure. Create a clearly named folder for that task. Use descriptive file names that help you recognize each document without opening it. Keep a record of the source and relevant dates where appropriate."],
          ["Keep a separate preparation list", "Create a separate preparation list. Include questions about forms, documents and instructions you do not yet understand. Mark what you have reviewed and what needs clarification. Do not assume that completing a personal list means you meet official requirements."],
          ["Limit access to sensitive information", "Use secure storage for sensitive information and limit access to the people who need it. Avoid sharing unnecessary personal details in an initial request."],
          ["Write down where an online step is unclear", "If an online procedure is unclear, write down the step where you are having difficulty. Bidayate can discuss your situation and help you understand how to prepare for the next step."],
        ],
      },
      ar: {
        title: "طريقة أبسط لتنظيم وثائقك الإدارية",
        description: "أنشئ نظاماً واضحاً لإدارة معلوماتك والتحضير للإجراءات الإلكترونية.",
        sections: [
          ["سمِّ المهمة أولاً", "تصبح المهام الإدارية أصعب عندما تكون الوثائق موزعة بين مجلدات ورسائل وأجهزة. طريقة بسيطة لتنظيم المعلومات تساعدك على فهم ما لديك وما يزال يحتاج إلى اهتمام."],
          ["أنشئ مجلداً واحداً للإجراء", "ابدأ بغرض الإجراء. أنشئ مجلداً باسم واضح لتلك المهمة. استخدم أسماء ملفات وصفية تساعدك على تمييز كل وثيقة دون فتحها. سجّل المصدر والتواريخ ذات الصلة عند الحاجة."],
          ["احتفظ بقائمة تحضير منفصلة", "أنشئ قائمة تحضير منفصلة. أدرج أسئلة عن الاستمارات والوثائق والتعليمات التي لم تفهمها بعد. علّم ما راجعته وما يحتاج إلى توضيح. لا تفترض أن إكمال قائمة شخصية يعني استيفاء المتطلبات الرسمية."],
          ["قيّد الوصول إلى المعلومات الحساسة", "استخدم تخزيناً آمناً للمعلومات الحساسة وقيّد الوصول على من يحتاجها. تجنّب مشاركة تفاصيل شخصية غير ضرورية في الطلب الأول."],
          ["دوّن الخطوة الإلكترونية غير الواضحة", "إذا كان إجراء إلكتروني غير واضح، فدوّن الخطوة التي تواجه فيها صعوبة. يمكن لبدايات مناقشة وضعك ومساعدتك على فهم كيفية التحضير للخطوة التالية."],
        ],
      },
      fr: {
        title: "Une façon plus simple d’organiser vos documents administratifs",
        description: "Créez un système clair pour gérer vos informations et préparer les démarches en ligne.",
        sections: [
          ["Nommez d’abord la tâche", "Les démarches administratives deviennent difficiles lorsque les documents sont dispersés entre dossiers, messages et appareils. Une organisation simple aide à voir ce que vous avez déjà et ce qui demande encore de l’attention."],
          ["Créez un dossier pour la démarche", "Commencez par l’objet de la démarche. Créez un dossier clairement nommé. Utilisez des noms de fichiers descriptifs. Notez la source et les dates utiles lorsque c’est pertinent."],
          ["Gardez une liste de préparation séparée", "Créez une liste de préparation distincte. Ajoutez les questions sur les formulaires, documents et consignes encore peu clairs. Marquez ce qui a été relu et ce qui reste à clarifier. Une liste personnelle ne signifie pas que vous remplissez les exigences officielles."],
          ["Limitez l’accès aux informations sensibles", "Utilisez un stockage sûr et limitez l’accès aux personnes concernées. Évitez de partager des détails personnels inutiles dans une première demande."],
          ["Notez l’étape en ligne peu claire", "Si une démarche en ligne n’est pas claire, notez l’étape où vous bloquez. Bidayate peut discuter de votre situation et vous aider à préparer la suite."],
        ],
      },
      es: {
        title: "Una forma más sencilla de organizar tus documentos administrativos",
        description: "Crea un sistema claro para gestionar tu información y prepararte para trámites en línea.",
        sections: [
          ["Nombra primero la tarea", "Las tareas administrativas se complican cuando los documentos están repartidos entre carpetas, mensajes y dispositivos. Una forma sencilla de organizar la información ayuda a ver lo que ya tienes y lo que aún necesita atención."],
          ["Crea una carpeta para el trámite", "Empieza por el objetivo del trámite. Crea una carpeta con un nombre claro. Usa nombres de archivo descriptivos. Anota la fuente y las fechas relevantes cuando corresponda."],
          ["Guarda una lista de preparación aparte", "Crea una lista de preparación separada. Incluye preguntas sobre formularios, documentos e instrucciones que aún no entiendes. Marca lo revisado y lo que falta por aclarar. Completar una lista personal no significa cumplir los requisitos oficiales."],
          ["Limita el acceso a la información sensible", "Usa un almacenamiento seguro y limita el acceso a quienes lo necesitan. Evita compartir datos personales innecesarios en la primera solicitud."],
          ["Anota el paso en línea que no está claro", "Si un trámite en línea no está claro, anota el paso en el que tienes dificultad. Bidayate puede comentar tu situación y ayudarte a preparar el siguiente paso."],
        ],
      },
    },
  },
];

export const draftPosts: Post[] = locales.flatMap(locale =>
  drafts.map(({ slug, topic, cover, service, copy }) => {
    const { title, description, sections } = copy[locale];
    return {
      id: `draft-${locale}-${slug}`,
      locale,
      slug,
      title,
      topic,
      cover,
      alt: alts[cover][locale],
      body: sections.map(([heading, paragraph]) => `${heading}\n${paragraph}`).join("\n\n"),
      sources: sources[locale],
      service,
      seoTitle: title,
      description,
      published: false,
    };
  }),
);
