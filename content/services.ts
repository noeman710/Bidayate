import { type Locale, title } from "@/content/routes";

type Service = {
  lead: string;
  question: string;
  help: string;
  tips: Record<string, string>;
};

type Entry = Omit<Service, "tips"> & {
  choices: Record<string, [label: string, tip: string]>;
};

const catalog: Record<number, Record<Locale, Entry>> = {
  6: {
    en: {
      lead: "Planning to join family abroad? Start by deciding what you and your relative can each prepare.",
      question: "Who is asking for help?",
      help: "We help you put family events in order, divide the paperwork and prepare questions about any notice you’ve received.",
      choices: {
        applicant: ["I’m the applicant", "Note who you plan to join and where each of you lives. List the family records you have and mark any differences in spelling."],
        helper: ["I’m helping a relative", "Ask your relative which tasks they want you to handle. Share the checklist and agree who will check each date."],
      },
    },
    ar: {
      lead: "هل تخطط للالتحاق بأسرتك في الخارج؟ اتفق مع قريبك أولاً على ما سيحضّره كل منكما.",
      question: "ما دورك في الطلب؟",
      help: "نساعدكما على ترتيب الأحداث العائلية حسب تواريخها، وتقسيم مهام تحضير الوثائق، وصياغة أسئلة حول أي إشعار توصلتما به.",
      choices: {
        applicant: ["أنا صاحب الطلب", "دوّن صلة القرابة بالشخص الذي ستلتحق به ومكان إقامة كل منكما. احصر الوثائق العائلية المتوفرة لديك ولاحظ أي اختلاف في كتابة الأسماء."],
        helper: ["أساعد أحد أقاربي", "اسأل قريبك عن المهام التي يود أن تتولاها. شاركه قائمة التحضير واتفقا على من سيراجع كل تاريخ."],
      },
    },
    fr: {
      lead: "Vous souhaitez rejoindre un proche à l’étranger ? Décidez ensemble de ce que chacun peut préparer.",
      question: "Quel est votre rôle dans la demande ?",
      help: "Nous vous aidons à retracer les événements familiaux, à répartir les démarches et à préparer vos questions sur un éventuel courrier reçu.",
      choices: {
        applicant: ["Je fais la demande", "Notez le lien de parenté et le lieu de résidence de chacun. Faites la liste des documents familiaux disponibles et relevez les différences d’orthographe."],
        helper: ["J’aide un proche", "Demandez à votre proche ce qu’il souhaite vous confier. Partagez la liste de préparation et décidez qui vérifiera chaque date."],
      },
    },
    es: {
      lead: "¿Quieres reunirte con tu familia en el extranjero? Acordad qué puede preparar cada persona.",
      question: "¿Qué papel tienes en la solicitud?",
      help: "Te ayudamos a ordenar las fechas familiares, repartir las tareas y preparar preguntas sobre cualquier notificación que hayas recibido.",
      choices: {
        applicant: ["Soy la persona solicitante", "Anota qué parentesco os une y dónde vive cada uno. Haz una lista de los documentos familiares que tienes y señala si algún nombre se escribe de distintas formas."],
        helper: ["Ayudo a un familiar", "Pregunta a tu familiar de qué tareas quiere que te encargues. Comparte la lista y acordad quién comprobará cada fecha."],
      },
    },
  },
  7: {
    en: {
      lead: "Plan your study consultation around the courses you’re comparing or the place you’ve been offered abroad.",
      question: "Where are you with admission?",
      help: "We help you separate questions for the school from those about translations, financial support and appointments.",
      choices: {
        exploring: ["Exploring courses", "Compare course dates, campus locations and teaching languages. Flag any details the school still needs to confirm."],
        admitted: ["Already admitted", "Check the start date and any conditions in your admission letter. If someone is helping with costs, agree which expenses to discuss together."],
      },
    },
    ar: {
      lead: "حضّر استشارتك للدراسة في الخارج انطلاقاً من البرامج التي تقارن بينها أو القبول الذي حصلت عليه.",
      question: "إلى أين وصلت في طلب القبول؟",
      help: "نساعدك على تحديد ما تسأل عنه المؤسسة التعليمية وما تناقشه معنا بشأن الترجمة وتغطية المصاريف والمواعيد.",
      choices: {
        exploring: ["أقارن بين البرامج", "قارن بين مواعيد الدراسة ومواقع المؤسسات ولغات التدريس. حدّد المعلومات التي ما زلت تنتظر تأكيدها من المؤسسة."],
        admitted: ["حصلت على القبول", "راجع تاريخ بدء الدراسة وأي شروط وردت في رسالة القبول. إذا كان هناك من يساهم في المصاريف، فاتفقا على النفقات التي ستناقشانها معاً."],
      },
    },
    fr: {
      lead: "Préparez votre consultation pour étudier à l’étranger à partir des formations envisagées ou de votre lettre d’admission.",
      question: "Où en êtes-vous de votre admission ?",
      help: "Nous distinguons avec vous les questions à poser à l’établissement de celles sur les traductions, la prise en charge et les rendez-vous.",
      choices: {
        exploring: ["Je compare les formations", "Comparez les dates, les lieux de cours et les langues d’enseignement. Relevez les points à faire confirmer par l’établissement."],
        admitted: ["Mon admission est confirmée", "Relisez la date de rentrée et les conditions éventuelles de votre admission. Si un proche participe aux frais, convenez des dépenses à examiner ensemble."],
      },
    },
    es: {
      lead: "Prepara tu consulta sobre estudios en el extranjero a partir de los cursos que estás comparando o de la plaza que te han ofrecido.",
      question: "¿En qué punto está tu admisión?",
      help: "Te ayudamos a distinguir las dudas que puede resolver el centro de las preguntas sobre traducciones, apoyo económico y citas.",
      choices: {
        exploring: ["Estoy comparando cursos", "Compara las fechas, los campus y los idiomas de enseñanza. Señala los datos que el centro aún debe confirmar."],
        admitted: ["Ya tengo plaza", "Revisa la fecha de inicio y las posibles condiciones de la carta de admisión. Si alguien te ayuda con los gastos, acordad cuáles vais a comentar."],
      },
    },
  },
  8: {
    en: {
      lead: "Whether you’re considering a job abroad or already have paperwork from an employer, start with what’s confirmed.",
      question: "What do you have so far?",
      help: "We help you match your notes to the employer’s information and prepare questions for the relevant authority. We don’t find jobs or promise approvals.",
      choices: {
        exploring: ["Exploring work", "Describe the role and location you have in mind. Write down what you would ask a prospective employer."],
        offer: ["I have an offer", "Compare the job title, work location and proposed start date with your conversations. Ask the employer to clarify any differences."],
        authorization: ["I have authorization", "Read the heading, dates and instructions on the authorization. Note what you and the employer have each done since receiving it."],
      },
    },
    ar: {
      lead: "سواء كنت تفكر في العمل بالخارج أو توصلت بوثائق من مشغّل، ابدأ بالمعلومات المؤكدة.",
      question: "إلى أي مرحلة وصلت؟",
      help: "نساعدك على مقارنة ملاحظاتك بمعلومات المشغّل وإعداد أسئلة للجهة المختصة. لا نوفر فرص عمل ولا نضمن الموافقة.",
      choices: {
        exploring: ["أبحث عن فرصة عمل", "صف الوظيفة التي تفكر فيها ومكان العمل. دوّن ما تود سؤاله لأي مشغّل محتمل."],
        offer: ["لدي عرض عمل", "قارن المسمى الوظيفي ومكان العمل وتاريخ البدء المقترح بما ناقشته مع المشغّل. اطلب منه توضيح أي اختلاف."],
        authorization: ["لدي تصريح عمل", "راجع عنوان التصريح والتواريخ والتعليمات الواردة فيه. دوّن ما قمت به أنت والمشغّل منذ استلامه."],
      },
    },
    fr: {
      lead: "Vous envisagez de travailler à l’étranger ou avez déjà reçu des documents d’un employeur ? Partons des éléments confirmés.",
      question: "Où en êtes-vous ?",
      help: "Nous comparons vos notes aux indications de l’employeur et préparons vos questions pour l’autorité compétente. Nous ne proposons pas d’emploi et ne garantissons aucune décision.",
      choices: {
        exploring: ["J’explore les possibilités", "Décrivez le poste et le lieu de travail envisagés. Notez les questions que vous poseriez à un employeur potentiel."],
        offer: ["J’ai une offre", "Comparez l’intitulé du poste, le lieu et la date de début proposée avec vos échanges. Demandez à l’employeur de préciser les écarts."],
        authorization: ["J’ai une autorisation", "Relisez le titre, les dates et les consignes de l’autorisation. Notez les démarches effectuées par chacun depuis sa réception."],
      },
    },
    es: {
      lead: "Tanto si te planteas trabajar en el extranjero como si ya tienes documentos de una empresa, empieza por los datos confirmados.",
      question: "¿En qué fase estás?",
      help: "Comparamos tus notas con la información de la empresa y preparamos preguntas para la autoridad competente. No ofrecemos empleo ni garantizamos resoluciones favorables.",
      choices: {
        exploring: ["Exploro opciones de trabajo", "Describe el puesto y el lugar de trabajo que tienes en mente. Anota qué preguntarías a una empresa interesada en contratarte."],
        offer: ["Tengo una oferta", "Compara el puesto, el lugar de trabajo y la fecha de inicio propuesta con lo que hablasteis. Pide a la empresa que aclare las diferencias."],
        authorization: ["Tengo una autorización", "Revisa el título, las fechas y las instrucciones de la autorización. Anota qué habéis hecho tú y la empresa desde que la recibisteis."],
      },
    },
  },
  9: {
    en: {
      lead: "Tell us where you plan to run your business so we can focus on the right questions from the start.",
      question: "Where will the project be based?",
      help: "For Spain, we help you outline the business and set aside questions about moving. For Morocco, we focus on setting up locally.",
      choices: {
        spain: ["A project in Spain", "Describe your first customer and the work you expect to do in Spain. Mark which plans depend on the timing of your move."],
        local: ["A business in Morocco", "Note your city, activity and any partners. Use the local business checklist to prepare for a setup consultation."],
      },
    },
    ar: {
      lead: "أخبرنا أين تنوي مزاولة نشاطك لنركّز من البداية على الأسئلة التي تهم مشروعك.",
      question: "أين ستؤسس مشروعك؟",
      help: "إذا كان المشروع في إسبانيا، نساعدك على تقديم فكرته وفصل أسئلة الانتقال عن مسائل النشاط. أما في المغرب فنركّز على خطوات التأسيس محلياً.",
      choices: {
        spain: ["مشروع في إسبانيا", "صف أول زبون تتوقع التعامل معه والعمل الذي ستنجزه في إسبانيا. حدّد الخطوات المرتبطة بموعد انتقالك."],
        local: ["مشروع في المغرب", "دوّن المدينة والنشاط والشركاء إن وجدوا. استعن بقائمة إنشاء المقاولة في المغرب لتحضير الاستشارة."],
      },
    },
    fr: {
      lead: "Précisez le lieu de votre future activité pour aborder dès le départ les questions qui vous concernent.",
      question: "Où comptez-vous exercer votre activité ?",
      help: "Pour l’Espagne, nous vous aidons à décrire votre projet et à distinguer les questions liées au départ. Au Maroc, nous nous concentrons sur la création de l’entreprise.",
      choices: {
        spain: ["Un projet en Espagne", "Décrivez votre premier client potentiel et le travail prévu en Espagne. Repérez les étapes qui dépendent de votre date de départ."],
        local: ["Une entreprise au Maroc", "Notez la ville, l’activité et les éventuels associés. Préparez la consultation avec la liste consacrée à la création d’entreprise au Maroc."],
      },
    },
    es: {
      lead: "Cuéntanos dónde quieres desarrollar tu actividad para centrar la consulta en las preguntas que te afectan.",
      question: "¿Dónde tendrá su sede el proyecto?",
      help: "Para España, te ayudamos a presentar la idea y a separar las dudas sobre el traslado. Para Marruecos, nos centramos en la creación de la empresa local.",
      choices: {
        spain: ["Un proyecto en España", "Describe a tu primer cliente potencial y el trabajo que harías en España. Señala qué planes dependen de la fecha del traslado."],
        local: ["Una empresa en Marruecos", "Anota la ciudad, la actividad y los posibles socios. Utiliza la lista de creación de empresas en Marruecos para preparar la consulta."],
      },
    },
  },
  10: {
    en: {
      lead: "Describe your plans in your own words. You don’t need to know the name of a permit to ask a question.",
      question: "What would you like to discuss?",
      help: "We help you organize your dates and identify what to ask the authorities. Only they can decide whether you qualify.",
      choices: {
        first: ["A first request", "Note where you live now, why you plan to move and when. If you’re joining family or taking a job, start with the guide for that purpose."],
        renewal: ["A renewal", "Check the wording and dates on your current permit. Note anything that has changed since your last request."],
        change: ["A change in circumstances", "Describe what was true before, what changed and when. Ask which office can confirm how that change affects you."],
      },
    },
    ar: {
      lead: "اشرح بكلماتك ما تنوي فعله. يمكنك طرح سؤالك حتى إن لم تعرف اسم تصريح الإقامة.",
      question: "ما الذي تود مناقشته؟",
      help: "نساعدك على ترتيب التواريخ وتحديد ما ستسأل عنه الجهات المختصة. وهي وحدها من يبتّ في استيفاء الشروط.",
      choices: {
        first: ["طلب لأول مرة", "دوّن مكان إقامتك الحالي وسبب الانتقال وموعده المتوقع. إذا كان هدفك الالتحاق بالأسرة أو العمل، فابدأ بالدليل المخصص لذلك."],
        renewal: ["تجديد الإقامة", "راجع العبارات والتواريخ الواردة في تصريحك الحالي. دوّن ما تغيّر منذ آخر طلب."],
        change: ["تغيّر في وضعيتي", "صف وضعك السابق وما تغيّر ومتى حدث ذلك. اسأل عن الجهة التي يمكنها توضيح أثر هذا التغيّر على وضعك."],
      },
    },
    fr: {
      lead: "Expliquez avec vos mots votre projet de vie. Inutile de connaître le nom d’un titre de séjour pour nous poser une question.",
      question: "Que souhaitez-vous aborder ?",
      help: "Nous vous aidons à retracer les dates et à préparer vos questions pour les autorités. Elles seules décident si vous remplissez les conditions.",
      choices: {
        first: ["Une première demande", "Notez votre résidence actuelle, le motif et la date prévue du départ. Si vous rejoignez un proche ou partez travailler, commencez par le guide correspondant."],
        renewal: ["Un renouvellement", "Relisez les mentions et les dates de votre titre actuel. Relevez ce qui a changé depuis votre dernière demande."],
        change: ["Un changement de situation", "Décrivez votre situation précédente, le changement et sa date. Demandez quel service peut vous en préciser les conséquences."],
      },
    },
    es: {
      lead: "Cuéntanos con tus palabras qué quieres hacer. No hace falta saber cómo se llama el permiso para plantear una duda.",
      question: "¿Qué quieres consultar?",
      help: "Te ayudamos a ordenar las fechas y preparar preguntas para las autoridades. Solo ellas pueden decidir si cumples los requisitos.",
      choices: {
        first: ["Una primera solicitud", "Anota dónde vives, por qué quieres trasladarte y cuándo. Si vas a reunirte con tu familia o a trabajar, empieza por la guía correspondiente."],
        renewal: ["Una renovación", "Revisa el texto y las fechas de tu permiso actual. Anota qué ha cambiado desde tu última solicitud."],
        change: ["Un cambio de situación", "Describe tu situación anterior, qué cambió y cuándo. Pregunta qué organismo puede aclarar cómo te afecta el cambio."],
      },
    },
  },
  11: {
    en: {
      lead: "Start with the part of your paperwork that’s holding you up. You can describe it without sending us files.",
      question: "What would you like to review?",
      help: "We help you organize a working list, read form instructions and identify what to confirm before arranging a translation.",
      choices: {
        checklist: ["Choosing a checklist", "Choose the list for your purpose and role. Compare it with the instructions you received and mark any unanswered questions."],
        form: ["A form", "Note the form title, version and the label of the confusing field. Leave personal answers out of your message."],
        translation: ["A translation", "List the document languages and intended recipient. Ask the recipient which languages and translation formats they accept before ordering anything."],
      },
    },
    ar: {
      lead: "ابدأ بالجزء الذي يعطّل تحضير ملفك. يمكنك وصفه لنا دون إرسال أي وثائق.",
      question: "ما الذي تود مراجعته؟",
      help: "نساعدك على تنظيم قائمة عمل وفهم تعليمات الاستمارة وتحديد ما ينبغي التأكد منه قبل طلب الترجمة.",
      choices: {
        checklist: ["اختيار قائمة التحضير", "اختر القائمة حسب هدفك ودورك. قارنها بالتعليمات التي توصلت بها وحدّد الأسئلة التي بقيت دون جواب."],
        form: ["استمارة", "دوّن عنوان الاستمارة ونسختها واسم الخانة غير الواضحة. لا تكتب إجاباتك الشخصية في الرسالة."],
        translation: ["ترجمة", "حدّد لغات الوثائق والجهة التي ستتسلمها. اسأل هذه الجهة عن اللغات وصيغ الترجمة المقبولة قبل طلب أي ترجمة."],
      },
    },
    fr: {
      lead: "Commençons par le point qui vous bloque dans votre dossier. Vous pouvez le décrire sans nous envoyer de fichiers.",
      question: "Que souhaitez-vous vérifier ?",
      help: "Nous vous aidons à organiser une liste de travail, à lire les consignes d’un formulaire et à préparer vos questions avant de faire traduire un document.",
      choices: {
        checklist: ["Le choix d’une liste", "Choisissez la liste qui correspond à votre projet et à votre rôle. Comparez-la aux consignes reçues et relevez les questions en suspens."],
        form: ["Un formulaire", "Notez le titre du formulaire, sa version et le libellé du champ qui pose problème. Gardez vos réponses personnelles pour vous."],
        translation: ["Une traduction", "Précisez la langue des documents et leur destinataire. Avant de commander une traduction, demandez-lui quelles langues et quels formats il accepte."],
      },
    },
    es: {
      lead: "Empieza por la parte del expediente que te plantea dudas. Puedes describirla sin enviarnos archivos.",
      question: "¿Qué te gustaría revisar?",
      help: "Te ayudamos a preparar una lista de trabajo, entender las instrucciones de un formulario y saber qué preguntar antes de encargar una traducción.",
      choices: {
        checklist: ["Elegir una lista", "Busca la lista que corresponda a tu objetivo y a tu papel. Compárala con las instrucciones recibidas y señala las dudas pendientes."],
        form: ["Un formulario", "Anota el título y la versión del formulario y el nombre del campo que te plantea dudas. Omite tus respuestas personales en el mensaje."],
        translation: ["Una traducción", "Anota los idiomas de los documentos y a quién van dirigidos. Pregunta qué idiomas y formatos de traducción acepta el destinatario antes de hacer el encargo."],
      },
    },
  },
  12: {
    en: {
      lead: "Identify the procedure and city before looking for an appointment through the authority’s official channel.",
      question: "Where do you need guidance?",
      help: "We help you read the authority’s appointment instructions and prepare a question for its contact service. We can’t check availability, book or guarantee a slot.",
      choices: {
        procedure: ["Choosing a procedure", "Write down the exact name of the procedure in your instructions. If two options sound alike, ask the authority which one applies in your city."],
        location: ["Choosing a location", "Note your city and the procedure you need. Check with the authority which office handles it and where that office publishes appointments."],
        unavailable: ["No appointments available", "Note the city, procedure and message you saw. Ask the authority how to proceed if no dates appear, especially if a notice mentions a deadline."],
      },
    },
    ar: {
      lead: "حدّد الإجراء والمدينة قبل البحث عن موعد عبر القناة الرسمية للجهة المعنية.",
      question: "أين تحتاج إلى توجيه؟",
      help: "نساعدك على فهم تعليمات حجز الموعد وإعداد سؤال لمصلحة الاستعلامات. لا نتحقق من توفر المواعيد ولا نحجزها أو نضمنها.",
      choices: {
        procedure: ["اختيار الإجراء", "دوّن اسم الإجراء كما ورد في التعليمات. إذا تشابه خياران فاسأل الجهة المعنية أيهما يناسب طلبك في مدينتك."],
        location: ["تحديد المكان", "دوّن مدينتك والإجراء الذي تريده. تأكد لدى الجهة المعنية من المكتب الذي يتولى الإجراء وأين يعلن عن مواعيده."],
        unavailable: ["لا توجد مواعيد متاحة", "دوّن المدينة والإجراء والرسالة التي ظهرت لك. اسأل الجهة المعنية عمّا يمكنك فعله عند غياب المواعيد، خصوصاً إذا ورد أجل محدد في إشعار."],
      },
    },
    fr: {
      lead: "Précisez la démarche et la ville avant de rechercher un rendez-vous sur le canal officiel de l’administration concernée.",
      question: "À quelle étape avez-vous besoin d’aide ?",
      help: "Nous vous aidons à lire les consignes de prise de rendez-vous et à formuler une question pour l’administration. Nous ne consultons pas les disponibilités et ne réservons ni ne garantissons de créneau.",
      choices: {
        procedure: ["Choisir la démarche", "Notez l’intitulé exact de la démarche dans vos consignes. Si deux options se ressemblent, demandez à l’administration laquelle choisir dans votre ville."],
        location: ["Trouver le bon lieu", "Précisez la ville et la démarche. Vérifiez auprès de l’administration quel bureau s’en charge et où il publie ses créneaux."],
        unavailable: ["Aucun créneau disponible", "Notez la ville, la démarche et le message affiché. Demandez à l’administration comment procéder en l’absence de créneau, surtout si un courrier mentionne une date limite."],
      },
    },
    es: {
      lead: "Identifica el trámite y la ciudad antes de buscar cita a través del canal oficial del organismo correspondiente.",
      question: "¿En qué paso necesitas orientación?",
      help: "Te ayudamos a interpretar las instrucciones para pedir cita y a preparar una pregunta para el organismo. No consultamos la disponibilidad ni reservamos o garantizamos citas.",
      choices: {
        procedure: ["Elegir el trámite", "Copia el nombre exacto del trámite que figura en las instrucciones. Si dos opciones se parecen, pregunta al organismo cuál corresponde en tu ciudad."],
        location: ["Elegir la oficina", "Anota la ciudad y el trámite. Confirma con el organismo qué oficina se encarga y dónde publica las citas."],
        unavailable: ["No hay citas disponibles", "Anota la ciudad, el trámite y el mensaje que aparece. Pregunta al organismo cómo proceder si no hay citas, sobre todo si una notificación menciona un plazo."],
      },
    },
  },
  13: {
    en: {
      lead: "Already submitted your application? Start with the last message you received and the date it arrived.",
      question: "What has happened since you applied?",
      help: "We help you prepare a clear inquiry, not track your case. If we’ve worked together before, contact the office about the next step.",
      choices: {
        waiting: ["I’m waiting", "Note the submission date and the last confirmation you received. Check where the authority says to send status questions."],
        notice: ["I received a notice", "Distinguish the date on the notice from the day you received it. Ask the sender to clarify any deadline promptly."],
        documents: ["More documents requested", "List each item in the request separately. Ask the sender to confirm the format, delivery channel and deadline for anything unclear."],
      },
    },
    ar: {
      lead: "هل سبق أن أودعت طلبك؟ ابدأ بآخر رسالة توصلت بها وتاريخ استلامها.",
      question: "ماذا حدث بعد إيداع الطلب؟",
      help: "نساعدك على صياغة استفسار واضح ولا نتتبع حالة الملف. إذا سبق أن تعاملت معنا، فتواصل مع المكتب لمناقشة الخطوة التالية.",
      choices: {
        waiting: ["أنتظر الرد", "دوّن تاريخ الإيداع وآخر تأكيد توصلت به. راجع تعليمات الجهة المعنية لمعرفة أين توجّه أسئلتك عن حالة الطلب."],
        notice: ["توصلت بإشعار", "ميّز بين تاريخ تحرير الإشعار وتاريخ استلامه. اطلب من الجهة المرسلة توضيح أي أجل دون تأخير."],
        documents: ["طُلبت مني وثائق إضافية", "دوّن كل وثيقة مطلوبة على حدة. استفسر من الجهة المرسلة عن الصيغة وطريقة التسليم والأجل إذا لم تكن واضحة."],
      },
    },
    fr: {
      lead: "Votre demande est déjà déposée ? Partez du dernier message reçu et de sa date de réception.",
      question: "Que s’est-il passé depuis le dépôt ?",
      help: "Nous vous aidons à formuler une demande de renseignements, sans suivre votre dossier à votre place. Si nous avons déjà travaillé ensemble, contactez le cabinet pour discuter de la suite.",
      choices: {
        waiting: ["J’attends une réponse", "Notez la date du dépôt et la dernière confirmation reçue. Vérifiez où l’administration vous invite à adresser vos questions sur l’avancement du dossier."],
        notice: ["J’ai reçu un courrier", "Distinguez la date du courrier de sa date de réception. Faites préciser sans tarder tout délai par l’expéditeur."],
        documents: ["On me demande des pièces", "Relevez chaque pièce demandée séparément. En cas de doute, faites confirmer le format, le mode d’envoi et le délai par l’expéditeur."],
      },
    },
    es: {
      lead: "¿Ya has presentado la solicitud? Empieza por el último mensaje recibido y la fecha en que te llegó.",
      question: "¿Qué ha pasado desde la presentación?",
      help: "Te ayudamos a redactar una consulta clara, pero no rastreamos tu expediente. Si ya te hemos atendido, contacta con la oficina para comentar el siguiente paso.",
      choices: {
        waiting: ["Espero una respuesta", "Anota la fecha de presentación y la última confirmación recibida. Comprueba dónde indica el organismo que puedes consultar el estado del expediente."],
        notice: ["He recibido una notificación", "Distingue la fecha de la notificación del día en que la recibiste. Pide cuanto antes al remitente que aclare cualquier duda sobre los plazos."],
        documents: ["Me piden más documentos", "Anota cada documento solicitado por separado. Si algo no está claro, confirma con el remitente el formato, la vía de entrega y el plazo."],
      },
    },
  },
  14: {
    en: {
      lead: "Starting a business in Morocco? Tell us what you plan to sell, where you’ll work and who is involved.",
      question: "How far along is your business?",
      help: "We help you turn a first idea into a short brief, divide setup tasks between partners and identify questions for local offices.",
      choices: {
        idea: ["I have an idea", "Describe one customer and what they would buy from you. Note whether you expect to work from home, on site or at a shop."],
        planning: ["I’m preparing to launch", "List decisions already made about the location and partners. Pick one open question to settle before committing to a cost."],
        started: ["I’ve started setting up", "List the steps you’ve taken, replies received and tasks still open. Assign someone to follow up on each one."],
      },
    },
    ar: {
      lead: "هل تفكر في إنشاء مقاولة بالمغرب؟ أخبرنا بما ستقدمه وأين ستعمل ومن سيشارك في المشروع.",
      question: "في أي مرحلة يوجد مشروعك؟",
      help: "نساعدك على تلخيص فكرتك وتوزيع مهام التأسيس بين الشركاء وتحديد الأسئلة التي ستطرحها على المصالح المحلية.",
      choices: {
        idea: ["لدي فكرة", "صف زبوناً محتملاً وما قد يشتريه منك. حدّد إن كنت ستعمل من المنزل أو لدى الزبون أو في محل."],
        planning: ["أستعد للانطلاق", "دوّن ما حسمته بشأن المكان والشركاء. اختر سؤالاً عالقاً تريد حسمه قبل الالتزام بأي مصاريف."],
        started: ["بدأت إجراءات التأسيس", "احصر الخطوات التي أنجزتها والردود التي توصلت بها والمهام المعلقة. حدّد من سيتابع كل مهمة."],
      },
    },
    fr: {
      lead: "Vous créez une entreprise au Maroc ? Expliquez-nous ce que vous comptez vendre, où vous travaillerez et avec qui.",
      question: "Où en est votre projet ?",
      help: "Nous vous aidons à résumer votre idée, à répartir les démarches entre associés et à préparer vos questions pour les services locaux.",
      choices: {
        idea: ["J’ai une idée", "Décrivez un client potentiel et ce qu’il achèterait chez vous. Précisez si vous envisagez de travailler à domicile, chez le client ou en boutique."],
        planning: ["Je prépare le lancement", "Notez les décisions prises sur le lieu et les associés. Choisissez une question à résoudre avant d’engager une dépense."],
        started: ["J’ai entamé les démarches", "Listez les démarches effectuées, les réponses reçues et les tâches en attente. Désignez une personne pour le suivi de chaque tâche."],
      },
    },
    es: {
      lead: "¿Vas a crear una empresa en Marruecos? Cuéntanos qué quieres vender, dónde trabajarás y quién participará.",
      question: "¿En qué fase está tu negocio?",
      help: "Te ayudamos a resumir la idea, repartir los trámites entre socios y preparar preguntas para las oficinas locales.",
      choices: {
        idea: ["Tengo una idea", "Describe a un posible cliente y qué te compraría. Indica si trabajarías desde casa, en las instalaciones del cliente o en un local."],
        planning: ["Preparo el lanzamiento", "Anota lo que ya has decidido sobre la ubicación y los socios. Elige una duda que quieras resolver antes de comprometerte a un gasto."],
        started: ["He iniciado los trámites", "Enumera las gestiones realizadas, las respuestas recibidas y las tareas pendientes. Asigna a alguien el seguimiento de cada tarea."],
      },
    },
  },
  15: {
    en: {
      lead: "Choose one routine at your business in Morocco that involves too much filing or repeated typing.",
      question: "Where would you like to start?",
      help: "We map the steps with your team. For example, a paper order can become a short online form with one dated record for the team to find.",
      choices: {
        paper: ["Organizing paper records", "Pick a folder you use often. Note how someone would find the latest copy and who should be able to see it."],
        forms: ["Moving forms online", "Use a blank form to mark fields you enter twice. Decide who checks each new entry before it becomes a shared record."],
      },
    },
    ar: {
      lead: "اختر مهمة متكررة في مقاولتك بالمغرب تستغرق وقتاً طويلاً في الأرشفة أو إعادة إدخال البيانات.",
      question: "من أين تود أن تبدأ؟",
      help: "نراجع الخطوات مع فريقك. مثلاً، يمكن تحويل طلب شراء ورقي إلى استمارة إلكترونية قصيرة تنشئ سجلاً واحداً مؤرخاً يسهل العثور عليه.",
      choices: {
        paper: ["تنظيم الملفات الورقية", "اختر ملفاً تستخدمه كثيراً. دوّن كيف يعثر الفريق على أحدث نسخة ومن يحق له الاطلاع عليها."],
        forms: ["اعتماد استمارات إلكترونية", "حدّد على استمارة فارغة الخانات التي تُدخل بياناتها مرتين. اتفقوا على من يراجع كل إدخال قبل مشاركته مع الفريق."],
      },
    },
    fr: {
      lead: "Choisissez une tâche courante dans votre entreprise au Maroc qui demande trop de classement ou de saisies répétées.",
      question: "Par quoi souhaitez-vous commencer ?",
      help: "Nous retraçons les étapes avec votre équipe. Un bon de commande papier peut par exemple devenir un court formulaire en ligne qui crée une fiche datée facile à retrouver.",
      choices: {
        paper: ["Classer les dossiers papier", "Choisissez un dossier souvent consulté. Notez comment retrouver la dernière version et qui doit pouvoir la consulter."],
        forms: ["Passer aux formulaires en ligne", "Sur un formulaire vierge, repérez les champs saisis deux fois. Décidez qui vérifiera chaque saisie avant de partager la fiche."],
      },
    },
    es: {
      lead: "Elige una tarea habitual de tu empresa en Marruecos en la que se dedica demasiado tiempo a archivar o repetir datos.",
      question: "¿Por dónde quieres empezar?",
      help: "Repasamos los pasos con tu equipo. Por ejemplo, un pedido en papel puede convertirse en un breve formulario en línea que crea una única ficha con fecha, fácil de localizar.",
      choices: {
        paper: ["Organizar el archivo en papel", "Elige una carpeta que uses a menudo. Anota cómo se localiza la última versión y quién debería poder consultarla."],
        forms: ["Pasar a formularios en línea", "Marca en un formulario en blanco los campos que rellenas dos veces. Decide quién revisará cada entrada antes de compartirla con el equipo."],
      },
    },
  },
  16: {
    en: {
      lead: "Tell us what your team in Morocco uses today and what you’d like to make easier for customers or staff.",
      question: "What would you like to improve?",
      help: "We compare simple options with your current tools, from a shared inquiry log to a searchable customer register. We use fictional examples for the first discussion.",
      choices: {
        inquiries: ["Responding to inquiries", "Trace a sample inquiry from a call or message to a reply. Note where your team loses track of who should respond."],
        records: ["Finding records", "Name the notebook, spreadsheet or app you use now. Pick one question you want to answer faster, such as which orders are still open."],
      },
    },
    ar: {
      lead: "أخبرنا بالأدوات التي يستخدمها فريقك في المغرب اليوم وما تريد تسهيله على الزبائن أو الموظفين.",
      question: "ما الذي تود تحسينه؟",
      help: "نقارن أدواتكم الحالية بحلول بسيطة مثل سجل مشترك للاستفسارات أو دليل زبائن قابل للبحث. نعتمد أمثلة افتراضية في النقاش الأول.",
      choices: {
        inquiries: ["الرد على الاستفسارات", "تتبّع مثالاً لاستفسار منذ تلقي مكالمة أو رسالة حتى الرد. حدّد متى يلتبس على الفريق من سيتولى الإجابة."],
        records: ["العثور على السجلات", "اذكر الدفتر أو جدول البيانات أو التطبيق الذي تستخدمه حالياً. اختر سؤالاً تريد الإجابة عنه بسرعة أكبر، مثل معرفة الطلبات التي لا تزال معلقة."],
      },
    },
    fr: {
      lead: "Quels outils votre équipe utilise-t-elle aujourd’hui au Maroc ? Dites-nous ce que vous aimeriez simplifier pour vos clients ou vos collaborateurs.",
      question: "Que souhaitez-vous améliorer ?",
      help: "Nous comparons vos outils à des solutions simples, du registre partagé des demandes au fichier client avec fonction de recherche. Le premier échange repose sur des exemples fictifs.",
      choices: {
        inquiries: ["Répondre aux demandes", "Suivez un exemple de demande depuis l’appel ou le message jusqu’à la réponse. Repérez le moment où l’équipe ne sait plus qui doit répondre."],
        records: ["Retrouver les fiches", "Précisez quel cahier, tableur ou logiciel vous utilisez. Choisissez une question à laquelle répondre plus vite, comme celle des commandes encore en attente."],
      },
    },
    es: {
      lead: "Cuéntanos qué herramientas usa hoy tu equipo en Marruecos y qué te gustaría facilitar a tus clientes o al personal.",
      question: "¿Qué te gustaría mejorar?",
      help: "Comparamos tus herramientas con opciones sencillas, desde un registro compartido de consultas hasta un fichero de clientes con buscador. En la primera conversación usamos ejemplos ficticios.",
      choices: {
        inquiries: ["Responder a consultas", "Sigue una consulta de ejemplo desde la llamada o el mensaje hasta la respuesta. Identifica cuándo deja de estar claro quién debe contestar."],
        records: ["Localizar fichas", "Indica qué cuaderno, hoja de cálculo o aplicación usas ahora. Elige una pregunta que te gustaría responder antes, como qué pedidos quedan pendientes."],
      },
    },
  },
};

export const serviceIds: number[] = Object.keys(catalog).map(Number);

function entry(locale: Locale, id: number) {
  if (!catalog[id]) throw new RangeError(`Not a service: ${title(locale, id)}`);
  return catalog[id][locale];
}

export function stages(locale: Locale, id: number): Record<string, string> {
  return Object.fromEntries(
    Object.entries(entry(locale, id).choices).map(([key, [label]]) => [key, label]),
  );
}

export function service(locale: Locale, id: number): Service {
  const { choices, ...copy } = entry(locale, id);
  return {
    ...copy,
    tips: Object.fromEntries(Object.entries(choices).map(([key, [, tip]]) => [key, tip])),
  };
}
