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
      lead: "Planning to join a family member abroad? We help you understand the process and prepare for the next steps together.",
      question: "Who is preparing the request?",
      help: "Family reunification procedures depend on your destination, relationship and the circumstances of the relative you plan to join. We help you organize both sides of the request and identify questions to discuss before applying.",
      choices: {
        applicant: ["I’m applying to join a relative", "Start with basic information about your plans and your relative's situation."],
        helper: ["I’m helping a family member join me", "Prepare an overview of your current circumstances and the information you may need to share."],
      },
    },
    ar: {
      lead: "هل تخطط للالتحاق بأحد أفراد الأسرة في الخارج؟ نساعدك على فهم المسار والاستعداد للخطوات المقبلة معاً.",
      question: "من يحضّر الطلب؟",
      help: "تعتمد إجراءات لمّ الشمل على الوجهة وصلة القرابة وظروف القريب الذي تنوي الالتحاق به. نساعدك على تنظيم جانبي الطلب وتحديد الأسئلة التي ينبغي مناقشتها قبل التقديم.",
      choices: {
        applicant: ["أتقدّم بطلب للالتحاق بقريب", "ابدأ بمعلومات أساسية عن خططك ووضع قريبك."],
        helper: ["أساعد أحد أفراد الأسرة على الالتحاق بي", "حضّر نظرة عامة على ظروفك الحالية والمعلومات التي قد تحتاج إلى مشاركتها."],
      },
    },
    fr: {
      lead: "Vous prévoyez de rejoindre un proche à l’étranger ? Nous vous aidons à comprendre la démarche et à préparer les prochaines étapes ensemble.",
      question: "Qui prépare la demande ?",
      help: "Les démarches de regroupement familial dépendent de la destination, du lien de parenté et de la situation du proche que vous souhaitez rejoindre. Nous vous aidons à organiser les deux côtés de la demande et à repérer les questions à discuter avant de déposer.",
      choices: {
        applicant: ["Je demande à rejoindre un proche", "Commencez par des informations de base sur vos projets et la situation de votre proche."],
        helper: ["J’aide un membre de ma famille à me rejoindre", "Préparez un aperçu de votre situation actuelle et des informations que vous pourrez avoir à partager."],
      },
    },
    es: {
      lead: "¿Piensas reunirte con un familiar en el extranjero? Te ayudamos a entender el proceso y a preparar juntos los siguientes pasos.",
      question: "¿Quién prepara la solicitud?",
      help: "Los trámites de reagrupación familiar dependen del destino, el parentesco y las circunstancias del familiar con el que piensas reunirte. Te ayudamos a organizar ambos lados de la solicitud y a identificar preguntas que comentar antes de presentar.",
      choices: {
        applicant: ["Solicito reunirme con un familiar", "Empieza con información básica sobre tus planes y la situación de tu familiar."],
        helper: ["Ayudo a un familiar a reunirse conmigo", "Prepara un resumen de tu situación actual y de la información que quizá debas compartir."],
      },
    },
  },
  7: {
    en: {
      lead: "Planning to study abroad? Get guidance on preparing your student visa application and understanding the steps ahead.",
      question: "Where are you with admission?",
      help: "Whether you're exploring study options or have already received an admission offer, your stage matters. Tell us about your chosen country, program and admission status so we can help you identify the information you need to prepare.",
      choices: {
        exploring: ["Exploring study options", "Write down the countries and institutions you are considering, and any questions you still have."],
        admitted: ["Received an admission offer", "Organize the program information, expected dates and any questions about financial support."],
      },
    },
    ar: {
      lead: "تخطط للدراسة في الخارج؟ احصل على إرشاد لتحضير طلب تأشيرة الدراسة وفهم الخطوات المقبلة.",
      question: "إلى أين وصلت في القبول؟",
      help: "سواء كنت تستكشف خيارات الدراسة أو تلقيت عرض قبول، فإن مرحلتك مهمة. أخبرنا بالبلد والبرنامج وحالة القبول لنساعدك على تحديد المعلومات التي تحتاج إلى تحضيرها.",
      choices: {
        exploring: ["أستكشف خيارات الدراسة", "دوّن البلدان والمؤسسات التي تفكر فيها وأي أسئلة ما زالت لديك."],
        admitted: ["تلقيت عرض قبول", "نظّم معلومات البرنامج والتواريخ المتوقعة وأي أسئلة عن الدعم المالي."],
      },
    },
    fr: {
      lead: "Vous envisagez d’étudier à l’étranger ? Recevez un accompagnement pour préparer votre visa étudiant et comprendre les étapes à venir.",
      question: "Où en êtes-vous de l’admission ?",
      help: "Que vous exploriez des formations ou ayez déjà reçu une offre d’admission, votre étape compte. Indiquez le pays, le programme et le statut d’admission pour que nous puissions vous aider à identifier les informations à préparer.",
      choices: {
        exploring: ["J’explore des formations", "Notez les pays et les établissements envisagés, ainsi que les questions encore ouvertes."],
        admitted: ["J’ai reçu une offre d’admission", "Organisez les informations du programme, les dates prévues et les questions sur le financement."],
      },
    },
    es: {
      lead: "¿Piensas estudiar en el extranjero? Recibe orientación para preparar tu visado de estudios y entender los pasos siguientes.",
      question: "¿En qué punto está la admisión?",
      help: "Tanto si estás explorando opciones de estudio como si ya has recibido una oferta de admisión, tu etapa importa. Cuéntanos el país, el programa y el estado de admisión para ayudarte a identificar la información que debes preparar.",
      choices: {
        exploring: ["Estoy explorando opciones de estudio", "Anota los países e instituciones que estás considerando y las preguntas que aún tengas."],
        admitted: ["He recibido una oferta de admisión", "Organiza la información del programa, las fechas previstas y las preguntas sobre el apoyo económico."],
      },
    },
  },
  8: {
    en: {
      lead: "Get guidance on the visa process when you are preparing to work abroad.",
      question: "What do you have so far?",
      help: "Your destination, job offer and authorization status can affect which procedure is relevant. We help you organize information about your employment situation and prepare the questions you need to resolve. Bidayate provides application guidance. We do not offer job placement or guarantee employment.",
      choices: {
        exploring: ["Exploring work opportunities", "Describe the role and location you have in mind, and the questions you would like to clarify."],
        offer: ["Have a job offer", "Note the job details you have received and any questions to discuss with your employer."],
        authorization: ["Have received a work authorization", "Record the heading, dates and instructions, and what you and the employer have done since."],
      },
    },
    ar: {
      lead: "احصل على إرشاد حول مسار التأشيرة عندما تستعد للعمل في الخارج.",
      question: "إلى أين وصلت حتى الآن؟",
      help: "قد تؤثر الوجهة وعرض العمل وحالة التصريح على الإجراء المعني. نساعدك على تنظيم معلومات وضعك المهني وإعداد الأسئلة التي تحتاج إلى حسمها. تقدّم بدايات إرشاداً في الطلب. ولا نوفر التوظيف ولا نضمن الحصول على عمل.",
      choices: {
        exploring: ["أستكشف فرص العمل", "صف الوظيفة والمكان اللذين تفكر فيهما والأسئلة التي تريد توضيحها."],
        offer: ["لدي عرض عمل", "دوّن تفاصيل العمل التي تلقيتها وأي أسئلة لمناقشتها مع المشغّل."],
        authorization: ["تلقيت تصريح عمل", "سجّل العنوان والتواريخ والتعليمات وما قمت به أنت والمشغّل منذ ذلك الحين."],
      },
    },
    fr: {
      lead: "Recevez un accompagnement sur la démarche de visa lorsque vous préparez un départ pour travailler.",
      question: "Où en êtes-vous ?",
      help: "La destination, l’offre d’emploi et le statut d’autorisation peuvent influencer la démarche concernée. Nous vous aidons à organiser les informations sur votre situation professionnelle et à préparer les questions à résoudre. Bidayate fournit un accompagnement à la demande. Nous ne proposons pas de placement et ne garantissons pas d’emploi.",
      choices: {
        exploring: ["J’explore des opportunités", "Décrivez le poste et le lieu envisagés, ainsi que les questions à clarifier."],
        offer: ["J’ai une offre d’emploi", "Notez les détails reçus et les questions à discuter avec l’employeur."],
        authorization: ["J’ai reçu une autorisation de travail", "Relevez l’intitulé, les dates et les consignes, ainsi que les démarches déjà faites."],
      },
    },
    es: {
      lead: "Recibe orientación sobre el proceso de visado cuando te preparas para trabajar en el extranjero.",
      question: "¿Qué tienes hasta ahora?",
      help: "El destino, la oferta de empleo y el estado de la autorización pueden influir en el trámite correspondiente. Te ayudamos a organizar la información de tu situación laboral y a preparar las preguntas que necesitas resolver. Bidayate ofrece orientación sobre la solicitud. No ofrecemos colocación laboral ni garantizamos empleo.",
      choices: {
        exploring: ["Estoy explorando oportunidades de trabajo", "Describe el puesto y el lugar que tienes en mente, y las preguntas que quieres aclarar."],
        offer: ["Tengo una oferta de trabajo", "Anota los datos del empleo que has recibido y las preguntas que quieres comentar con la empresa."],
        authorization: ["He recibido una autorización de trabajo", "Registra el encabezado, las fechas y las instrucciones, y lo que habéis hecho tú y la empresa desde entonces."],
      },
    },
  },
  9: {
    en: {
      lead: "Planning to start or develop a business abroad? Get guidance on preparing for the relevant visa or residency procedure.",
      question: "Where are you with the project?",
      help: "Tell us about the country where you want to establish your project, your current preparation and the information you already have. We help you organize your plans and identify questions for the official process. This guidance does not include business registration, financial advice, investment services or company incorporation.",
      choices: {
        project: ["I am clarifying the project", "Describe the destination, the project overview and the questions you want to discuss."],
        preparing: ["I have started preparing", "Note the information already gathered and what still needs clarification for the visa or residency pathway."],
      },
    },
    ar: {
      lead: "تخطط لبدء مشروع أو تطويره في الخارج؟ احصل على إرشاد للتحضير لتأشيرة أو إجراء إقامة مناسب.",
      question: "إلى أين وصلت في المشروع؟",
      help: "أخبرنا بالبلد الذي تريد تأسيس مشروعك فيه وبتحضيرك الحالي والمعلومات المتوفرة لديك. نساعدك على تنظيم خططك وتحديد أسئلة المسار الرسمي. لا يشمل هذا الإرشاد تسجيل الأعمال أو المشورة المالية أو خدمات الاستثمار أو تأسيس الشركات.",
      choices: {
        project: ["أوضّح المشروع", "صف الوجهة ونظرة عامة على المشروع والأسئلة التي تريد مناقشتها."],
        preparing: ["بدأت التحضير", "دوّن المعلومات التي جمعتها وما يزال يحتاج إلى توضيح لمسار التأشيرة أو الإقامة."],
      },
    },
    fr: {
      lead: "Vous prévoyez de créer ou de développer une activité à l’étranger ? Recevez un accompagnement pour préparer le visa ou la démarche de séjour concernée.",
      question: "Où en est le projet ?",
      help: "Indiquez le pays où vous souhaitez établir votre projet, votre préparation actuelle et les informations déjà disponibles. Nous vous aidons à organiser vos plans et à repérer les questions pour la démarche officielle. Cet accompagnement n’inclut pas l’immatriculation, le conseil financier, les services d’investissement ni la création de société.",
      choices: {
        project: ["Je précise le projet", "Décrivez la destination, l’aperçu du projet et les questions à discuter."],
        preparing: ["J’ai commencé à préparer", "Notez les informations déjà rassemblées et ce qui reste à clarifier pour le visa ou le séjour."],
      },
    },
    es: {
      lead: "¿Piensas iniciar o desarrollar un negocio en el extranjero? Recibe orientación para preparar el visado o trámite de residencia correspondiente.",
      question: "¿En qué punto está el proyecto?",
      help: "Cuéntanos el país donde quieres establecer tu proyecto, tu preparación actual y la información que ya tienes. Te ayudamos a organizar tus planes e identificar preguntas para el proceso oficial. Esta orientación no incluye el registro de empresas, asesoría financiera, servicios de inversión ni constitución de sociedades.",
      choices: {
        project: ["Estoy aclarando el proyecto", "Describe el destino, un resumen del proyecto y las preguntas que quieres comentar."],
        preparing: ["He empezado a preparar", "Anota la información ya reunida y lo que aún hay que aclarar para el visado o la residencia."],
      },
    },
  },
  10: {
    en: {
      lead: "Get guidance when preparing for a residence permit, renewal or another residency-related request.",
      question: "What would you like to discuss?",
      help: "Your country, current status and reason for residence can affect the steps you need to take. We help you organize relevant information and identify what to prepare before proceeding with the appropriate authority.",
      choices: {
        first: ["First application", "Note the destination, your current situation and the reason for the residency request."],
        renewal: ["Renewal", "Check the dates on your current permit and note anything that has changed."],
        change: ["Change of situation", "Describe what changed and when, and the questions you want to clarify with the authority."],
      },
    },
    ar: {
      lead: "احصل على إرشاد عند التحضير لتصريح إقامة أو تجديده أو طلب آخر مرتبط بالإقامة.",
      question: "ما الذي تود مناقشته؟",
      help: "قد يؤثر بلدك ووضعك الحالي وسبب الإقامة على الخطوات التي تحتاج إلى اتخاذها. نساعدك على تنظيم المعلومات ذات الصلة وتحديد ما ينبغي تحضيره قبل المتابعة مع الجهة المختصة.",
      choices: {
        first: ["طلب أول", "دوّن الوجهة ووضعك الحالي وسبب طلب الإقامة."],
        renewal: ["تجديد", "راجع التواريخ في تصريحك الحالي ودوّن ما تغيّر."],
        change: ["تغيّر في الوضع", "صف ما تغيّر ومتى، والأسئلة التي تريد توضيحها مع الجهة المختصة."],
      },
    },
    fr: {
      lead: "Recevez un accompagnement pour préparer un titre de séjour, un renouvellement ou une autre demande liée au séjour.",
      question: "Que souhaitez-vous aborder ?",
      help: "Votre pays, votre statut actuel et le motif du séjour peuvent influencer les étapes à suivre. Nous vous aidons à organiser les informations utiles et à identifier ce qu’il faut préparer avant de poursuivre auprès de l’autorité compétente.",
      choices: {
        first: ["Première demande", "Notez la destination, votre situation actuelle et le motif de la demande de séjour."],
        renewal: ["Renouvellement", "Vérifiez les dates de votre titre actuel et notez ce qui a changé."],
        change: ["Changement de situation", "Décrivez ce qui a changé et quand, ainsi que les questions à clarifier avec l’autorité."],
      },
    },
    es: {
      lead: "Recibe orientación al preparar un permiso de residencia, una renovación u otra solicitud relacionada con la residencia.",
      question: "¿Qué quieres consultar?",
      help: "Tu país, tu situación actual y el motivo de la residencia pueden influir en los pasos que debes dar. Te ayudamos a organizar la información relevante e identificar qué preparar antes de continuar con la autoridad competente.",
      choices: {
        first: ["Primera solicitud", "Anota el destino, tu situación actual y el motivo de la solicitud de residencia."],
        renewal: ["Renovación", "Revisa las fechas de tu permiso actual y anota lo que haya cambiado."],
        change: ["Cambio de situación", "Describe qué cambió y cuándo, y las preguntas que quieres aclarar con la autoridad."],
      },
    },
  },
  11: {
    en: {
      lead: "Organize your documents and prepare your information with guidance for your administrative or visa-related procedure.",
      question: "What would you like to review?",
      help: "Preparing a file can involve several forms, documents and questions. We help you understand what information is relevant to your situation, identify what needs clarification and organize your material for the next step.",
      choices: {
        checklist: ["Organizing existing documents", "List what you already have and the questions you still want to discuss."],
        form: ["A form", "Note the form title and the part that is unclear. Leave personal answers out of the request."],
        translation: ["A translation or certification question", "Note the document languages and ask the recipient what they accept before ordering anything."],
      },
    },
    ar: {
      lead: "نظّم وثائقك وحضّر معلوماتك بإرشاد لإجرائك الإداري أو المرتبط بالتأشيرة.",
      question: "ما الذي تود مراجعته؟",
      help: "قد يشمل تحضير الملف عدة استمارات ووثائق وأسئلة. نساعدك على فهم المعلومات المناسبة لوضعك وتحديد ما يحتاج إلى توضيح وتنظيم موادك للخطوة التالية.",
      choices: {
        checklist: ["تنظيم الوثائق الحالية", "احصر ما لديك والأسئلة التي ما زلت تريد مناقشتها."],
        form: ["استمارة", "دوّن عنوان الاستمارة والجزء غير الواضح. لا تدرج إجاباتك الشخصية في الطلب."],
        translation: ["سؤال عن ترجمة أو تصديق", "دوّن لغات الوثائق واسأل الجهة المستلمة عمّا تقبله قبل طلب أي ترجمة."],
      },
    },
    fr: {
      lead: "Organisez vos documents et préparez vos informations avec un accompagnement pour votre démarche administrative ou de visa.",
      question: "Que souhaitez-vous vérifier ?",
      help: "Préparer un dossier peut impliquer plusieurs formulaires, documents et questions. Nous vous aidons à comprendre les informations utiles à votre situation, à repérer ce qui doit être clarifié et à organiser vos documents pour la suite.",
      choices: {
        checklist: ["Organiser les documents existants", "Listez ce que vous avez déjà et les questions encore à discuter."],
        form: ["Un formulaire", "Notez le titre du formulaire et le point peu clair. N’indiquez pas vos réponses personnelles dans la demande."],
        translation: ["Une question de traduction ou de légalisation", "Notez les langues des documents et demandez au destinataire ce qu’il accepte avant toute commande."],
      },
    },
    es: {
      lead: "Organiza tus documentos y prepara tu información con orientación para tu trámite administrativo o de visado.",
      question: "¿Qué te gustaría revisar?",
      help: "Preparar un expediente puede implicar varios formularios, documentos y preguntas. Te ayudamos a entender qué información es relevante para tu situación, identificar lo que hay que aclarar y organizar tu material para el siguiente paso.",
      choices: {
        checklist: ["Organizar los documentos existentes", "Anota lo que ya tienes y las preguntas que aún quieres comentar."],
        form: ["Un formulario", "Anota el título del formulario y la parte que no está clara. No incluyas respuestas personales en la solicitud."],
        translation: ["Una duda de traducción o legalización", "Anota los idiomas de los documentos y pregunta al destinatario qué acepta antes de encargar nada."],
      },
    },
  },
  12: {
    en: {
      lead: "Understand the appointment process for your procedure and prepare the information you need before attending.",
      question: "Where do you need guidance?",
      help: "Appointment systems and availability depend on the relevant organization. We help you identify the official channels to consult, prepare your questions and organize information before an appointment. Appointment availability and scheduling are controlled by the relevant authority or designated provider.",
      choices: {
        procedure: ["Choosing a procedure", "Write down the procedure named in your instructions and the questions you still have."],
        location: ["Choosing a location", "Note your city and the procedure, and check which office publishes appointment information."],
        unavailable: ["No appointments available", "Note the message you saw and ask the authority how to proceed, especially if a notice mentions a deadline."],
      },
    },
    ar: {
      lead: "افهم مسار الموعد لإجرائك وحضّر المعلومات التي تحتاجها قبل الحضور.",
      question: "أين تحتاج إلى إرشاد؟",
      help: "تعتمد أنظمة المواعيد وتوفرها على الجهة المعنية. نساعدك على تحديد القنوات الرسمية التي ينبغي مراجعتها وإعداد أسئلتك وتنظيم المعلومات قبل الموعد. توفر المواعيد وجدولتها بيد الجهة المختصة أو الجهة المعيّنة.",
      choices: {
        procedure: ["اختيار الإجراء", "دوّن الإجراء المذكور في تعليماتك والأسئلة التي ما زالت لديك."],
        location: ["اختيار المكان", "دوّن مدينتك والإجراء، وتحقق من المكتب الذي ينشر معلومات المواعيد."],
        unavailable: ["لا توجد مواعيد متاحة", "دوّن الرسالة التي ظهرت لك واسأل الجهة المختصة كيف تتابع، خاصة إذا ذكر إشعار أجلاً."],
      },
    },
    fr: {
      lead: "Comprenez la procédure de rendez-vous de votre démarche et préparez les informations nécessaires avant de vous présenter.",
      question: "À quelle étape avez-vous besoin d’aide ?",
      help: "Les systèmes de rendez-vous et les disponibilités dépendent de l’organisme concerné. Nous vous aidons à identifier les canaux officiels à consulter, à préparer vos questions et à organiser vos informations. Les disponibilités et la planification dépendent de l’autorité compétente ou du prestataire désigné.",
      choices: {
        procedure: ["Choisir la démarche", "Notez la démarche indiquée dans vos consignes et les questions encore ouvertes."],
        location: ["Choisir le lieu", "Notez la ville et la démarche, et vérifiez quel bureau publie les informations de rendez-vous."],
        unavailable: ["Aucun créneau disponible", "Notez le message affiché et demandez à l’autorité comment procéder, surtout si un courrier mentionne un délai."],
      },
    },
    es: {
      lead: "Comprende el proceso de citas de tu trámite y prepara la información que necesitas antes de acudir.",
      question: "¿En qué paso necesitas orientación?",
      help: "Los sistemas de citas y la disponibilidad dependen del organismo correspondiente. Te ayudamos a identificar los canales oficiales que consultar, preparar tus preguntas y organizar la información antes de una cita. La disponibilidad y la programación dependen de la autoridad competente o del proveedor designado.",
      choices: {
        procedure: ["Elegir el trámite", "Anota el trámite indicado en tus instrucciones y las preguntas que aún tengas."],
        location: ["Elegir el lugar", "Anota la ciudad y el trámite, y comprueba qué oficina publica la información de citas."],
        unavailable: ["No hay citas disponibles", "Anota el mensaje que viste y pregunta a la autoridad cómo proceder, sobre todo si una notificación menciona un plazo."],
      },
    },
  },
  13: {
    en: {
      lead: "Already submitted an application? Get help organizing your information and understanding what to do next.",
      question: "What has happened since you applied?",
      help: "You may be waiting for a response, have received a request for further information or need to clarify a deadline. Tell us what has happened so far and we can discuss the next steps and relevant official information. This website does not track live cases or access government records.",
      choices: {
        waiting: ["Waiting for a response", "Note the submission date and the last confirmation you received."],
        notice: ["Received a notice", "Keep a copy of the notice and record any date mentioned."],
        documents: ["Asked for more information", "List each requested item and the questions you want to clarify with the sender."],
      },
    },
    ar: {
      lead: "هل قدّمت طلباً بالفعل؟ احصل على مساعدة في تنظيم معلوماتك وفهم الخطوة التالية.",
      question: "ماذا حدث بعد تقديم الطلب؟",
      help: "قد تكون بانتظار رد، أو تلقيت طلباً لمزيد من المعلومات، أو تحتاج إلى توضيح أجل. أخبرنا بما حدث حتى الآن ويمكننا مناقشة الخطوات المقبلة والمعلومات الرسمية ذات الصلة. لا يتتبع هذا الموقع الملفات الجارية ولا يصل إلى سجلات حكومية.",
      choices: {
        waiting: ["أنتظر رداً", "دوّن تاريخ التقديم وآخر تأكيد تلقيته."],
        notice: ["تلقيت إشعاراً", "احتفظ بنسخة من الإشعار وسجّل أي تاريخ مذكور."],
        documents: ["طُلبت مني معلومات إضافية", "احصر كل عنصر مطلوب والأسئلة التي تريد توضيحها مع الجهة المرسلة."],
      },
    },
    fr: {
      lead: "Votre demande est déjà déposée ? Faites-vous aider pour organiser vos informations et comprendre la suite.",
      question: "Que s’est-il passé depuis le dépôt ?",
      help: "Vous attendez peut-être une réponse, avez reçu une demande d’informations complémentaires ou devez clarifier un délai. Dites-nous ce qui s’est passé et nous pourrons discuter de la suite et des informations officielles utiles. Ce site ne suit pas les dossiers en cours et n’accède pas aux registres administratifs.",
      choices: {
        waiting: ["J’attends une réponse", "Notez la date de dépôt et la dernière confirmation reçue."],
        notice: ["J’ai reçu une notification", "Conservez une copie de la notification et relevez toute date mentionnée."],
        documents: ["On me demande des informations", "Listez chaque élément demandé et les questions à clarifier avec l’expéditeur."],
      },
    },
    es: {
      lead: "¿Ya has presentado una solicitud? Recibe ayuda para organizar tu información y entender qué hacer a continuación.",
      question: "¿Qué ha pasado desde que presentaste la solicitud?",
      help: "Puede que estés esperando una respuesta, hayas recibido una petición de más información o necesites aclarar un plazo. Cuéntanos qué ha ocurrido y podremos comentar los siguientes pasos y la información oficial relevante. Este sitio no hace seguimiento de expedientes en curso ni accede a registros oficiales.",
      choices: {
        waiting: ["Espero una respuesta", "Anota la fecha de presentación y la última confirmación recibida."],
        notice: ["He recibido una notificación", "Guarda una copia de la notificación y anota cualquier fecha mencionada."],
        documents: ["Me piden más información", "Anota cada elemento solicitado y las preguntas que quieres aclarar con el remitente."],
      },
    },
  },
  14: {
    en: {
      lead: "Opening an agency, a branch or a company? We help you prepare the setup steps and the legal and administrative files that go with them.",
      question: "How far along is the project?",
      help: "We help you list the steps for your activity, organize the documents for the company name, articles of association and registrations, and prepare questions about premises and permits. Regulated legal acts stay with qualified professionals, and the authorities make the final decisions.",
      choices: {
        idea: ["I have an idea", "Describe the project and the first administrative question you want to discuss."],
        planning: ["I’m preparing to launch", "Note decisions already made and one question still open."],
        started: ["I’ve started setting up", "List the steps taken and the tasks still open."],
      },
    },
    ar: {
      lead: "تفتح وكالة أو فرعاً أو شركة؟ نساعدك على تحضير خطوات التأسيس والملفات القانونية والإدارية المرتبطة بها.",
      question: "إلى أين وصل المشروع؟",
      help: "نساعدك على حصر الخطوات المناسبة لنشاطك، وتنظيم وثائق اسم الشركة ونظامها الأساسي والتسجيلات، وتحضير أسئلتك حول المقر والتراخيص. تبقى الأعمال القانونية المنظَّمة من اختصاص المهنيين المؤهلين، والقرار النهائي للجهات المختصة.",
      choices: {
        idea: ["لدي فكرة", "صف المشروع وأول سؤال إداري تريد مناقشته."],
        planning: ["أستعد للانطلاق", "دوّن القرارات المتخذة وسؤالاً واحداً ما زال مفتوحاً."],
        started: ["بدأت إجراءات التأسيس", "احصر الخطوات المنجزة والمهام المعلقة."],
      },
    },
    fr: {
      lead: "Vous ouvrez une agence, une succursale ou une société ? Nous vous aidons à préparer les étapes d’implantation et les dossiers juridiques et administratifs qui les accompagnent.",
      question: "Où en est le projet ?",
      help: "Nous vous aidons à lister les étapes propres à votre activité, à organiser les documents liés au nom, aux statuts et aux immatriculations, et à préparer vos questions sur le local et les autorisations. Les actes juridiques réglementés relèvent des professionnels habilités et les autorités prennent les décisions finales.",
      choices: {
        idea: ["J’ai une idée", "Décrivez le projet et la première question administrative à discuter."],
        planning: ["Je prépare le lancement", "Notez les décisions déjà prises et une question encore ouverte."],
        started: ["J’ai entamé les démarches", "Listez les étapes effectuées et les tâches encore ouvertes."],
      },
    },
    es: {
      lead: "¿Vas a abrir una agencia, una sucursal o una empresa? Te ayudamos a preparar los pasos de implantación y los expedientes legales y administrativos que los acompañan.",
      question: "¿En qué fase está el proyecto?",
      help: "Te ayudamos a enumerar los pasos de tu actividad, a organizar los documentos del nombre, los estatutos y los registros, y a preparar tus preguntas sobre el local y los permisos. Los actos jurídicos regulados corresponden a profesionales habilitados y las autoridades toman las decisiones finales.",
      choices: {
        idea: ["Tengo una idea", "Describe el proyecto y la primera pregunta administrativa que quieres comentar."],
        planning: ["Preparo el lanzamiento", "Anota las decisiones ya tomadas y una pregunta aún abierta."],
        started: ["He iniciado los trámites", "Enumera los pasos dados y las tareas aún abiertas."],
      },
    },
  },
  15: {
    en: {
      lead: "Get help moving from scattered paperwork to a clearer way of organizing documents and completing digital procedures.",
      question: "Where would you like to start?",
      help: "Administrative work often involves online forms, files and information stored in different places. We help you understand the digital steps involved, organize your material and prepare for the procedure you need to complete.",
      choices: {
        paper: ["Organizing digital documents", "Create a clearly named folder and note what still needs attention."],
        forms: ["Preparing an online form", "Write down the step where you are having difficulty and the information still needed."],
      },
    },
    ar: {
      lead: "احصل على مساعدة للانتقال من أوراق متناثرة إلى طريقة أوضح لتنظيم الوثائق وإنجاز الإجراءات الرقمية.",
      question: "من أين تود أن تبدأ؟",
      help: "غالباً ما تشمل الأعمال الإدارية استمارات إلكترونية وملفات ومعلومات محفوظة في أماكن مختلفة. نساعدك على فهم الخطوات الرقمية وتنظيم موادك والتحضير للإجراء الذي تحتاج إلى إنجازه.",
      choices: {
        paper: ["تنظيم الوثائق الرقمية", "أنشئ مجلداً باسم واضح ودوّن ما يزال يحتاج إلى اهتمام."],
        forms: ["تحضير استمارة إلكترونية", "دوّن الخطوة التي تواجه فيها صعوبة والمعلومات التي ما زالت مطلوبة."],
      },
    },
    fr: {
      lead: "Faites-vous aider pour passer de documents dispersés à une façon plus claire d’organiser vos dossiers et d’accomplir vos démarches numériques.",
      question: "Par quoi souhaitez-vous commencer ?",
      help: "Le travail administratif implique souvent des formulaires en ligne, des fichiers et des informations stockés à différents endroits. Nous vous aidons à comprendre les étapes numériques, à organiser vos documents et à préparer la démarche à accomplir.",
      choices: {
        paper: ["Organiser les documents numériques", "Créez un dossier clairement nommé et notez ce qui demande encore de l’attention."],
        forms: ["Préparer un formulaire en ligne", "Notez l’étape où vous bloquez et les informations encore nécessaires."],
      },
    },
    es: {
      lead: "Recibe ayuda para pasar de papeles dispersos a una forma más clara de organizar documentos y completar trámites digitales.",
      question: "¿Por dónde quieres empezar?",
      help: "El trabajo administrativo suele implicar formularios en línea, archivos e información guardada en distintos sitios. Te ayudamos a entender los pasos digitales, organizar tu material y prepararte para el trámite que necesitas completar.",
      choices: {
        paper: ["Organizar documentos digitales", "Crea una carpeta con un nombre claro y anota lo que aún necesita atención."],
        forms: ["Preparar un formulario en línea", "Anota el paso en el que tienes dificultad y la información que aún falta."],
      },
    },
  },
  16: {
    en: {
      lead: "This digital solutions page is awaiting client confirmation and is not presented as a current public service.",
      question: "What would you like to discuss?",
      help: "If this offering is confirmed later, we can discuss administrative tasks you want to make easier to manage online. We do not advertise unconfirmed software, automation products or paid plans.",
      choices: {
        inquiries: ["Responding to inquiries", "Describe the administrative task and where you currently lose track."],
        records: ["Finding records", "Name the current tool and one question you want to answer more easily."],
      },
    },
    ar: {
      lead: "صفحة الحلول الرقمية هذه بانتظار تأكيد العميل ولا تُعرض كخدمة عامة حالية.",
      question: "ما الذي تود مناقشته؟",
      help: "إذا أُكّد هذا العرض لاحقاً، يمكننا مناقشة المهام الإدارية التي تريد تسهيل إدارتها إلكترونياً. ولا نروّج لبرمجيات أو منتجات أتمتة أو خطط مدفوعة غير مؤكدة.",
      choices: {
        inquiries: ["الرد على الاستفسارات", "صف المهمة الإدارية وأين تضيع المتابعة حالياً."],
        records: ["العثور على السجلات", "اذكر الأداة الحالية وسؤالاً واحداً تريد الإجابة عنه بسهولة أكبر."],
      },
    },
    fr: {
      lead: "Cette page de solutions numériques attend la confirmation du client et n’est pas présentée comme un service public actuel.",
      question: "Que souhaitez-vous aborder ?",
      help: "Si cette offre est confirmée plus tard, nous pourrons discuter des tâches administratives que vous souhaitez rendre plus simples en ligne. Nous ne présentons pas de logiciels, d’automatisations ou d’offres payantes non confirmés.",
      choices: {
        inquiries: ["Répondre aux demandes", "Décrivez la tâche administrative et l’endroit où le suivi se perd aujourd’hui."],
        records: ["Retrouver des fiches", "Indiquez l’outil actuel et une question à laquelle répondre plus facilement."],
      },
    },
    es: {
      lead: "Esta página de soluciones digitales está pendiente de confirmación del cliente y no se presenta como un servicio público actual.",
      question: "¿Qué quieres consultar?",
      help: "Si esta oferta se confirma más adelante, podemos comentar las tareas administrativas que quieres gestionar con más facilidad en línea. No anunciamos software, productos de automatización ni planes de pago no confirmados.",
      choices: {
        inquiries: ["Responder a consultas", "Describe la tarea administrativa y dónde se pierde ahora el seguimiento."],
        records: ["Encontrar fichas", "Indica la herramienta actual y una pregunta que quieras responder con más facilidad."],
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
