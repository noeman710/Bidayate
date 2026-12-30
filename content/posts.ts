import { locales, topicIds, type Locale } from "@/content/routes";
import { draftPosts } from "@/content/drafts";
import type { Post } from "@/lib/demo-types";

type Article = {
  slug: string;
  topic: "family" | "study" | "business" | "work" | "residence";
  cover: "family-preparation" | "student-preparation" | "business" | "work" | "residency" | "digital-documents";
  /** Unpublished fixture date. Drafts are not shown publicly. */
  publishedAt: string;
  copy: Record<Locale, {
    title: string;
    description: string;
    sections: [heading: string, paragraph: string][];
  }>;
};

const sources: Record<Locale, string> = {
  en: "Unpublished editorial fixture. Not official instructions.",
  ar: "مسودة تحريرية غير منشورة. ليست تعليمات رسمية.",
  fr: "Fiche éditoriale non publiée. Ce ne sont pas des consignes officielles.",
  es: "Ficha editorial no publicada. No son instrucciones oficiales.",
};

const covers: Record<Article["cover"], Record<Locale, string>> = {
  "family-preparation": { en: "Family members planning together at a table", ar: "أفراد أسرة يخططون معاً حول طاولة", fr: "Des proches planifient ensemble autour d’une table", es: "Familiares planificando juntos en una mesa" },
  "student-preparation": { en: "University applicant working at a library table", ar: "متقدمة للدراسة الجامعية تعمل على طاولة في المكتبة", fr: "Une candidate universitaire travaille à une table de bibliothèque", es: "Una solicitante universitaria trabaja en una mesa de biblioteca" },
  business: { en: "Professional walking outside a modern office building", ar: "مهني يسير أمام مبنى مكاتب حديث", fr: "Professionnel marchant devant un immeuble de bureaux moderne", es: "Profesional caminando frente a un edificio de oficinas moderno" },
  work: { en: "Professional walking outside a modern office building", ar: "مهني يسير أمام مبنى مكاتب حديث", fr: "Professionnel marchant devant un immeuble de bureaux moderne", es: "Profesional caminando frente a un edificio de oficinas moderno" },
  residency: { en: "Couple standing together by the window of a new home", ar: "زوجان يقفان معاً عند نافذة منزل جديد", fr: "Couple debout ensemble près de la fenêtre d’un nouveau logement", es: "Pareja de pie junto a la ventana de un nuevo hogar" },
  "digital-documents": { en: "Hands organizing papers and a folder beside a laptop and smartphone", ar: "يدان ترتبان أوراقاً وملفاً بجانب حاسوب محمول وهاتف", fr: "Des mains rangent des papiers et un dossier près d’un ordinateur et d’un téléphone", es: "Unas manos ordenan papeles y una carpeta junto a un portátil y un teléfono" },
};

const articles: Article[] = [
  {
    slug: "preparing-for-a-family-consultation",
    topic: "family",
    cover: "family-preparation",
    publishedAt: "2026-12-18T10:00:00.000Z",
    copy: {
      en: {
        title: "Preparing for a family consultation",
        description: "Planning to join a relative abroad? Compare dates, divide tasks and agree on a first question together.",
        sections: [
          ["Start with one sentence", "Try explaining the situation without names or document numbers. For example: “I live in Laayoune, my spouse lives abroad and we want to know what each of us can prepare.” If you’re helping a relative, say which part they’ve asked you to handle."],
          ["Make a timeline together", "On a sheet of paper, give each event a date and a short label. A wedding, a move and the arrival of a letter belong on separate lines. If you remember different dates, leave both in your notes and mark which record could settle the question."],
          ["Divide the checks", "Share the public family checklist rather than a folder of personal records. One person might check how a name appears on two documents while the other looks for the original letter. Agree when you’ll compare notes and which question you want to ask first."],
        ],
      },
      ar: {
        title: "كيف تستعد لاستشارة حول التجمع العائلي؟",
        description: "هل تنوي الالتحاق بأحد أقاربك في الخارج؟ قارنا التواريخ ووزّعا المهام واتفقا على أول سؤال تودان طرحه.",
        sections: [
          ["ابدأ بجملة واحدة", "حاول شرح وضعك دون ذكر أسماء أو أرقام وثائق. يمكنك مثلاً أن تقول: «أقيم في العيون وزوجتي في الخارج، ونريد معرفة ما يمكن أن يحضّره كل منا». وإذا كنت تساعد قريباً، فاذكر المهمة التي طلب منك تولّيها."],
          ["رتّبا الأحداث معاً", "خصّصا في ورقة سطراً لكل حدث مع تاريخه ووصف قصير له. افصلا بين تاريخ الزواج وتاريخ الانتقال ويوم استلام رسالة. إذا اختلفتما في تذكّر تاريخ ما، فاحتفظا بالتاريخين في ملاحظاتكما وحدّدا الوثيقة التي قد تحسم الأمر."],
          ["تقاسما مهام المراجعة", "شاركا رابط قائمة التحضير العامة بدل تبادل ملفات شخصية. يمكن لأحدكما مقارنة كتابة اسم في وثيقتين بينما يبحث الآخر عن أصل الرسالة. اتفقا على موعد لمقارنة الملاحظات وعلى السؤال الذي ستطرحانه أولاً."],
        ],
      },
      fr: {
        title: "Préparer une consultation en famille",
        description: "Vous souhaitez rejoindre un proche à l’étranger ? Comparez vos dates, répartissez les tâches et choisissez ensemble une première question.",
        sections: [
          ["Commencez par une phrase", "Essayez de décrire la situation sans citer de noms ni de numéros de documents. Par exemple : « Je vis à Laâyoune, mon conjoint vit à l’étranger et nous aimerions savoir ce que chacun peut préparer. » Si vous aidez un proche, précisez ce qu’il vous a confié."],
          ["Retracez les événements à deux", "Sur une feuille, associez à chaque événement une date et quelques mots. Réservez une ligne au mariage, une autre au déménagement et une autre à la réception d’un courrier. Si vos souvenirs divergent, gardez les deux dates et notez quel document permettrait de trancher."],
          ["Répartissez les vérifications", "Partagez la liste publique plutôt qu’un dossier de documents personnels. L’un peut comparer l’orthographe d’un nom sur deux pièces pendant que l’autre cherche le courrier original. Fixez un moment pour faire le point et choisissez ensemble la première question à poser."],
        ],
      },
      es: {
        title: "Cómo preparar una consulta familiar",
        description: "¿Quieres reunirte con un familiar en el extranjero? Comparad fechas, repartid las tareas y elegid juntos la primera pregunta.",
        sections: [
          ["Empieza con una frase", "Intenta explicar la situación sin nombres ni números de documentos. Por ejemplo: «Vivo en El Aaiún, mi pareja vive en el extranjero y queremos saber qué puede preparar cada uno». Si ayudas a un familiar, indica de qué te ha pedido que te encargues."],
          ["Ordenad las fechas juntos", "En una hoja, asignad a cada acontecimiento una fecha y una breve descripción. Dedicad líneas distintas a la boda, la mudanza y la recepción de una carta. Si recordáis fechas diferentes, conservad ambas en las notas e indicad qué documento podría resolver la duda."],
          ["Repartid las comprobaciones", "Compartid la lista pública en lugar de una carpeta de documentos personales. Uno puede comparar cómo aparece un nombre en dos documentos mientras el otro busca la carta original. Acordad cuándo compararéis las notas y qué pregunta queréis hacer primero."],
        ],
      },
    },
  },
  {
    slug: "from-course-search-to-admission",
    topic: "study",
    cover: "student-preparation",
    publishedAt: "2026-12-04T10:00:00.000Z",
    copy: {
      en: {
        title: "From comparing courses to getting a place",
        description: "Keep course dates, admission conditions and questions for a sponsor separate as you plan your studies abroad.",
        sections: [
          ["Give each course its own line", "Write down the campus, teaching language, start date and the last reply you received. A course you like and a course that has offered you a place may be on the same shortlist. Label each one so you can tell them apart."],
          ["Read the offer twice", "First, look for dates. Then look for anything the school asks you to confirm. If the letter gives a reply date and a first day of classes, record both. Ask the school which date applies to each action instead of treating them as one deadline."],
          ["Compare plans with your sponsor", "Talk through tuition, housing and travel separately. Mark which estimates still need checking and who will ask. For the first consultation, describe your admission stage and the question you want to resolve. Leave bank details and personal files out."],
        ],
      },
      ar: {
        title: "من مقارنة البرامج الدراسية إلى الحصول على القبول",
        description: "افصل بين تواريخ الدراسة وشروط القبول والأسئلة الموجهة للمتكفّل بالمصاريف عند التخطيط للدراسة في الخارج.",
        sections: [
          ["خصّص سطراً لكل برنامج", "دوّن مكان الدراسة ولغة التدريس وتاريخ البدء وآخر رد توصلت به. قد تتضمن قائمتك برنامجاً يعجبك وآخر حصلت فيه على قبول. ضع ملاحظة أمام كل برنامج حتى لا تختلط عليك المراحل."],
          ["اقرأ رسالة القبول مرتين", "ابحث أولاً عن التواريخ، ثم عمّا تطلب منك المؤسسة تأكيده. إذا ذكرت الرسالة موعد الرد وأول يوم للدراسة، فدوّن التاريخين. اسأل المؤسسة عن التاريخ المرتبط بكل خطوة بدل اعتبارهما أجلاً واحداً."],
          ["راجع الخطة مع المتكفّل بالمصاريف", "ناقشا تكاليف الدراسة والسكن والسفر كلّاً على حدة. حدّدا التقديرات التي تحتاج إلى مراجعة ومن سيستفسر عنها. في الاستشارة الأولى، يكفي وصف مرحلة القبول والسؤال الذي تود حسمه دون مشاركة بيانات بنكية أو ملفات شخصية."],
        ],
      },
      fr: {
        title: "Du choix de la formation à l’admission",
        description: "Pour préparer vos études à l’étranger, distinguez calendrier des cours, conditions d’admission et questions de financement.",
        sections: [
          ["Une ligne par formation", "Notez le campus, la langue d’enseignement, la date de rentrée et la dernière réponse reçue. Une formation qui vous attire peut côtoyer dans votre liste une autre qui vous a déjà proposé une place. Indiquez où vous en êtes pour chacune."],
          ["Relisez la lettre en deux temps", "Cherchez d’abord les dates, puis les points que l’établissement vous demande de confirmer. Si la lettre mentionne une date de réponse et un premier jour de cours, notez les deux. Demandez à l’établissement à quelle action correspond chaque date."],
          ["Faites le point avec la personne qui vous aide", "Discutez séparément des frais de scolarité, de logement et de voyage. Repérez les estimations à vérifier et décidez qui s’en chargera. Pour le premier échange, précisez votre stade d’admission et votre question, sans communiquer de données bancaires ni de documents personnels."],
        ],
      },
      es: {
        title: "De comparar cursos a conseguir plaza",
        description: "Distingue las fechas académicas, las condiciones de admisión y las dudas sobre financiación al planificar tus estudios en el extranjero.",
        sections: [
          ["Una línea para cada curso", "Anota el campus, el idioma de enseñanza, la fecha de inicio y la última respuesta recibida. En tu lista puede haber un curso que te interesa y otro en el que ya te han ofrecido plaza. Indica en qué punto estás con cada uno."],
          ["Lee la carta dos veces", "Busca primero las fechas y luego lo que el centro te pide que confirmes. Si la carta indica una fecha para responder y otra para empezar las clases, apunta las dos. Pregunta al centro qué corresponde hacer en cada fecha en vez de tratarlas como un único plazo."],
          ["Habla con quien te ayuda con los gastos", "Comentad por separado la matrícula, el alojamiento y el viaje. Marcad las estimaciones pendientes de comprobar y quién se encargará de ello. En la primera consulta, indica en qué fase de admisión estás y qué duda tienes, sin enviar datos bancarios ni archivos personales."],
        ],
      },
    },
  },
  {
    slug: "your-first-business-order-in-morocco",
    topic: "business",
    cover: "business",
    publishedAt: "2026-11-27T10:00:00.000Z",
    copy: {
      en: {
        title: "Starting a business in Morocco? Describe your first order",
        description: "Use a single imaginary order to work out what you’ll need, what it might cost and which questions to ask locally.",
        sections: [
          ["Picture a customer", "Imagine a café in Laayoune asks you to print its menus. How would you agree on a design, buy the paper and hand over the finished order? A short example gives the office a clearer picture of your activity than a broad label like “services”."],
          ["Sort the costs by frequency", "A printer you might buy once, paper you buy per order and rent you pay each month belong on different lines. Mark each amount as a quote or an estimate. If a partner already owns equipment, note what you’ve agreed about using it."],
          ["Find the first open decision", "Walk through the order again. If choosing a workspace is holding everything up, put that question first. Ask the office to help identify which points to check locally before you commit to a space or buy equipment."],
        ],
      },
      ar: {
        title: "هل تؤسس مقاولة في المغرب؟ صف أول طلب لزبون",
        description: "تخيّل طلباً واحداً لتحديد ما تحتاج إليه والتكاليف المتوقعة والأسئلة التي ستطرحها على المصالح المحلية.",
        sections: [
          ["تخيّل زبوناً", "لنفترض أن مقهى في العيون طلب منك طباعة قوائم الطعام. كيف ستتفقان على التصميم؟ وكيف ستشتري الورق وتسلّم الطلب؟ يعطي هذا المثال المكتب فكرة أوضح عن نشاطك من وصف عام مثل «خدمات»."],
          ["صنّف المصاريف حسب تكرارها", "خصّص سطراً للطابعة التي قد تشتريها مرة واحدة، وآخر للورق الذي تشتريه لكل طلب، وثالثاً للكراء الشهري. ميّز بين مبالغ عروض الأسعار والتقديرات. وإذا كان لأحد الشركاء تجهيزات، فدوّن ما اتفقتم عليه بشأن استعمالها."],
          ["حدّد أول قرار معلّق", "راجع مراحل الطلب من جديد. إذا كان اختيار مكان العمل يعطّل بقية الخطوات، فابدأ بهذا السؤال. اطلب من المكتب مساعدتك على تحديد النقاط التي ستستوضحها محلياً قبل الالتزام بكراء محل أو شراء تجهيزات."],
        ],
      },
      fr: {
        title: "Créer une entreprise au Maroc : imaginez votre première commande",
        description: "Une commande fictive suffit pour repérer vos besoins, estimer vos frais et préparer vos questions aux services locaux.",
        sections: [
          ["Imaginez un client", "Un café de Laâyoune vous demande d’imprimer ses menus. Comment valideriez-vous la maquette, achèteriez-vous le papier et livreriez-vous la commande ? Cet exemple donne au cabinet une idée plus précise de votre activité qu’une mention générale comme « services »."],
          ["Classez les frais par fréquence", "Sur trois lignes distinctes, notez l’imprimante achetée une seule fois, le papier acheté à chaque commande et le loyer mensuel. Précisez si chaque montant vient d’un devis ou d’une estimation. Si un associé possède déjà du matériel, indiquez ce que vous avez convenu pour son utilisation."],
          ["Repérez la première décision en suspens", "Reprenez les étapes de la commande. Si le choix d’un local bloque la suite, commencez par cette question. Demandez au cabinet de vous aider à repérer les points à vérifier sur place avant de vous engager sur un local ou d’acheter du matériel."],
        ],
      },
      es: {
        title: "¿Vas a emprender en Marruecos? Describe tu primer pedido",
        description: "Un pedido ficticio te ayudará a identificar qué necesitas, cuánto podría costar y qué preguntar en las oficinas locales.",
        sections: [
          ["Imagina a un cliente", "Una cafetería de El Aaiún te pide que imprimas sus cartas. ¿Cómo acordarías el diseño, comprarías el papel y entregarías el pedido? Este ejemplo explica mejor tu actividad a la oficina que una denominación genérica como «servicios»."],
          ["Ordena los gastos por frecuencia", "Dedica una línea a la impresora que comprarías una vez, otra al papel de cada pedido y otra al alquiler mensual. Señala qué importes proceden de un presupuesto y cuáles son estimaciones. Si un socio ya tiene equipo, anota qué habéis acordado sobre su uso."],
          ["Localiza la primera decisión pendiente", "Repasa el pedido. Si elegir un local bloquea el resto, empieza por esa pregunta. Pide a la oficina que te ayude a identificar qué conviene comprobar en tu ciudad antes de comprometerte con un local o comprar equipo."],
        ],
      },
    },
  },
  {
    slug: "questions-for-an-employer-in-spain",
    topic: "work",
    cover: "work",
    publishedAt: "2026-11-20T10:00:00.000Z",
    copy: {
      en: {
        title: "What to clarify with an employer in Spain",
        description: "Turn a conversation, an offer or an authorization into a short set of questions for your work consultation.",
        sections: [
          ["Name the stage", "Start your notes with the latest thing that happened. “We discussed a position” is different from “I received a written offer.” If an authorization has arrived, copy its heading into your private notes rather than guessing what it covers."],
          ["Compare the details that changed", "Suppose you discussed a job in one city but the offer names another. Ask whether that is the company address or your work location. Do the same with the proposed start date, and note who confirmed any change."],
          ["Decide who will ask", "Keep questions about duties and schedules for the employer. Put questions about the wording of an official notice in a separate list for its sender. For each open point, write who will ask and where you will keep the reply."],
        ],
      },
      ar: {
        title: "ما الذي تستوضحه من مشغّل في إسبانيا؟",
        description: "حوّل ما دار في محادثة أو ورد في عرض عمل أو تصريح إلى أسئلة محددة لاستشارتك حول العمل.",
        sections: [
          ["حدّد المرحلة", "ابدأ ملاحظاتك بآخر ما حدث. فقولك «ناقشنا فرصة عمل» يختلف عن «توصلت بعرض مكتوب». إذا توصلت بتصريح، فانقل عنوانه إلى ملاحظاتك الخاصة بدل افتراض ما يشمله."],
          ["قارن التفاصيل التي تغيّرت", "لنفترض أنك ناقشت عملاً في مدينة ثم وجدت في العرض اسم مدينة أخرى. اسأل إن كان العنوان يخص مقر الشركة أم مكان عملك. افعل الشيء نفسه مع تاريخ البدء المقترح ودوّن من أكّد أي تغيير."],
          ["اتفقا على من سيسأل", "وجّه أسئلة المهام وأوقات العمل إلى المشغّل. واجمع في قائمة منفصلة أسئلتك عن عبارات أي إشعار رسمي لتطرحها على الجهة التي أرسلته. حدّد لكل نقطة معلقة من سيستفسر عنها وأين سيُحفظ الرد."],
        ],
      },
      fr: {
        title: "Les points à clarifier avec un employeur en Espagne",
        description: "À partir d’un entretien, d’une offre ou d’une autorisation, préparez quelques questions pour votre consultation sur le travail.",
        sections: [
          ["Précisez votre étape", "Commencez par le dernier événement. « Nous avons discuté d’un poste » ne dit pas la même chose que « J’ai reçu une offre écrite ». Si une autorisation est arrivée, recopiez son intitulé dans vos notes personnelles plutôt que d’en supposer la portée."],
          ["Comparez les détails qui ont changé", "Vous aviez évoqué un poste dans une ville et l’offre en mentionne une autre ? Demandez si l’adresse correspond au siège de l’entreprise ou au lieu de travail. Vérifiez aussi la date de début proposée et notez qui a confirmé tout changement."],
          ["Décidez qui posera la question", "Réservez à l’employeur les questions sur les missions et les horaires. Regroupez à part les questions sur les termes d’un courrier officiel pour son expéditeur. Pour chaque point en suspens, précisez qui s’en chargera et où conserver la réponse."],
        ],
      },
      es: {
        title: "Qué aclarar con una empresa en España",
        description: "Convierte una conversación, una oferta o una autorización en preguntas concretas para tu consulta sobre trabajo.",
        sections: [
          ["Indica en qué fase estás", "Empieza las notas por lo último que ha ocurrido. «Hablamos de un puesto» no es lo mismo que «Recibí una oferta por escrito». Si ha llegado una autorización, copia el encabezado en tus notas privadas en vez de dar por hecho qué abarca."],
          ["Contrasta los detalles que han cambiado", "Imagina que hablasteis de un puesto en una ciudad y en la oferta figura otra. Pregunta si se trata de la sede de la empresa o de tu lugar de trabajo. Comprueba también la fecha de inicio propuesta y apunta quién confirmó cada cambio."],
          ["Decidid quién preguntará", "Reserva las preguntas sobre funciones y horarios para la empresa. Agrupa aparte las dudas sobre el texto de una notificación oficial para planteárselas a quien la envió. Para cada asunto pendiente, anota quién preguntará y dónde guardaréis la respuesta."],
        ],
      },
    },
  },
  {
    slug: "a-timeline-for-your-residence-consultation",
    topic: "residence",
    cover: "residency",
    publishedAt: "2026-11-06T10:00:00.000Z",
    copy: {
      en: {
        title: "A timeline for your residence consultation",
        description: "Explain a first request, renewal or change of circumstances with a few clearly labelled dates and one focused question.",
        sections: [
          ["Describe what changed", "If you’re planning your first move, start with where you live and what you hope to do at your destination. For a renewal or change, write two sentences instead: one about your situation at the last request and one about it today."],
          ["Give every date a meaning", "A letter may carry one date and reach you on another. Write “date on letter” and “day received” on separate lines. Add planned events in a different column so a proposed move is never mistaken for something that already happened."],
          ["Keep the exact wording", "If a notice mentions a time limit you don’t understand, note the phrase as written. Ask the sender promptly which date and action it refers to. Use your timeline to explain the question, not to calculate a deadline or decide which permit applies."],
        ],
      },
      ar: {
        title: "كيف ترتّب التواريخ قبل استشارة الإقامة؟",
        description: "اشرح طلبك الأول أو التجديد أو تغيّر وضعك ببضعة تواريخ واضحة وسؤال محدد.",
        sections: [
          ["صِف ما تغيّر", "إذا كنت تخطط لانتقالك الأول، فابدأ بمكان إقامتك وما تنوي فعله في وجهتك. أما إذا كنت تناقش تجديداً أو تغيّراً في وضعيتك، فاكتب جملتين: واحدة تصف وضعك عند الطلب السابق وأخرى تصفه اليوم."],
          ["حدّد معنى كل تاريخ", "قد تحمل الرسالة تاريخاً وتصلك في يوم آخر. اكتب «التاريخ الوارد في الرسالة» و«يوم الاستلام» في سطرين منفصلين. ضع الأحداث المتوقعة في عمود آخر حتى لا يبدو الانتقال المخطط له كأنه حدث بالفعل."],
          ["احتفظ بالعبارة الأصلية", "إذا ورد في إشعار أجل غير واضح، فدوّن العبارة كما هي. اسأل الجهة المرسلة دون تأخير عن التاريخ والإجراء المقصودين. استعمل تسلسل الأحداث لشرح سؤالك لا لحساب الأجل أو تحديد نوع التصريح الذي ينطبق عليك."],
        ],
      },
      fr: {
        title: "Une chronologie pour votre consultation sur le séjour",
        description: "Présentez une première demande, un renouvellement ou un changement de situation avec quelques dates précises et une question ciblée.",
        sections: [
          ["Décrivez ce qui a changé", "Pour un premier départ, commencez par votre lieu de résidence actuel et votre projet à destination. Pour un renouvellement ou un changement, rédigez plutôt deux phrases : l’une sur votre situation lors de la dernière demande, l’autre sur votre situation actuelle."],
          ["Donnez un sens à chaque date", "Un courrier peut être daté d’un jour et arriver un autre jour. Inscrivez « date du courrier » et « jour de réception » sur deux lignes. Placez les projets dans une autre colonne pour ne pas confondre un déménagement envisagé avec un déménagement déjà effectué."],
          ["Gardez les termes d’origine", "Si un courrier mentionne un délai peu clair, relevez la phrase exacte. Demandez sans tarder à l’expéditeur de préciser la date et l’action concernées. Votre chronologie sert à expliquer la question, pas à calculer une échéance ni à déterminer le titre applicable."],
        ],
      },
      es: {
        title: "Una cronología para tu consulta sobre residencia",
        description: "Explica una primera solicitud, una renovación o un cambio de situación con unas pocas fechas bien identificadas y una pregunta concreta.",
        sections: [
          ["Describe qué ha cambiado", "Si estás planeando tu primer traslado, empieza por dónde vives y qué quieres hacer en tu destino. Para una renovación o un cambio, escribe dos frases: una sobre tu situación en la última solicitud y otra sobre la actual."],
          ["Explica cada fecha", "Una carta puede llevar una fecha y llegarte otro día. Escribe «fecha de la carta» y «día de recepción» en líneas distintas. Anota los planes en otra columna para no confundir una mudanza prevista con una ya realizada."],
          ["Conserva el texto original", "Si una notificación menciona un plazo que no entiendes, copia la frase exacta. Pregunta cuanto antes al remitente a qué fecha y acción se refiere. Usa la cronología para explicar la duda, no para calcular un plazo o decidir qué permiso te corresponde."],
        ],
      },
    },
  },
  {
    slug: "comparing-family-records-across-languages",
    topic: "family",
    cover: "digital-documents",
    publishedAt: "2026-10-23T10:00:00.000Z",
    copy: {
      en: {
        title: "When a family name has two spellings",
        description: "Compare family records in different languages and prepare a precise translation question without sharing personal details.",
        sections: [
          ["Compare one detail at a time", "Suppose a surname appears as one word in a letter and two words in another record. In your private notes, copy each version exactly as written, including the space. Don’t edit the original or assume which version the recipient expects."],
          ["Identify the version you’re reading", "Ask your relative whether they’re looking at the same record, a translation or an older copy. Note its date and language. You may discover that you were comparing two versions of the same document."],
          ["Ask before arranging a translation", "A useful first question is: “How should we explain a difference in spacing between two records?” You can describe the issue without giving the name. Ask the intended recipient which versions and formats they want to review."],
        ],
      },
      ar: {
        title: "عندما يُكتب الاسم العائلي بطريقتين",
        description: "قارن بين وثائق العائلة بلغات مختلفة وحضّر سؤالاً محدداً عن الترجمة دون مشاركة بيانات شخصية.",
        sections: [
          ["قارن تفصيلاً واحداً في كل مرة", "لنفترض أن الاسم العائلي كُتب في رسالة على شكل كلمة واحدة وفي وثيقة أخرى على شكل كلمتين. انقل الصيغتين إلى ملاحظاتك الخاصة كما وردتا، بما في ذلك المسافة بين الكلمتين. لا تعدّل الأصل ولا تفترض أي صيغة تتوقعها الجهة المستقبلة."],
          ["حدّد النسخة التي تقرؤها", "اسأل قريبك إن كان يراجع الوثيقة نفسها أم ترجمة لها أم نسخة أقدم. دوّن تاريخها ولغتها. قد تكتشفان أنكما تقارنان نسختين من الوثيقة نفسها."],
          ["استفسر قبل طلب الترجمة", "يمكنك أن تبدأ بهذا السؤال: «كيف نوضّح اختلاف المسافة بين كلمتين في وثيقتين؟». تستطيع وصف المسألة دون ذكر الاسم. اسأل الجهة التي ستتسلم الوثائق عن النسخ والصيغ التي ترغب في مراجعتها."],
        ],
      },
      fr: {
        title: "Quand un nom de famille a deux orthographes",
        description: "Comparez des documents familiaux en plusieurs langues et préparez une question sur la traduction sans dévoiler de données personnelles.",
        sections: [
          ["Comparez un détail à la fois", "Un nom de famille apparaît en un mot dans un courrier et en deux mots sur un autre document. Recopiez chaque version à l’identique dans vos notes personnelles, espace compris. Ne modifiez pas l’original et ne présumez pas de la forme attendue par le destinataire."],
          ["Identifiez la version consultée", "Demandez à votre proche s’il regarde le même document, une traduction ou une copie plus ancienne. Notez sa date et sa langue. Vous découvrirez peut-être que vous compariez deux versions d’une même pièce."],
          ["Renseignez-vous avant de faire traduire", "Vous pouvez commencer ainsi : « Comment expliquer une différence d’espacement entre deux documents ? » Inutile de communiquer le nom pour décrire le problème. Demandez au destinataire quelles versions et quels formats il souhaite examiner."],
        ],
      },
      es: {
        title: "Cuando un apellido se escribe de dos maneras",
        description: "Compara documentos familiares en distintos idiomas y plantea una duda concreta sobre la traducción sin revelar datos personales.",
        sections: [
          ["Compara un detalle cada vez", "Imagina que un apellido aparece como una sola palabra en una carta y como dos en otro documento. Copia ambas versiones en tus notas privadas tal y como aparecen, incluido el espacio. No modifiques el original ni des por hecho qué versión espera el destinatario."],
          ["Identifica la versión que estás leyendo", "Pregunta a tu familiar si está mirando el mismo documento, una traducción o una copia anterior. Anota su fecha y su idioma. Quizá descubráis que estabais comparando dos versiones de un mismo documento."],
          ["Pregunta antes de encargar la traducción", "Puedes empezar con esta pregunta: «¿Cómo explicamos que en un documento haya un espacio entre dos palabras y en otro no?». No necesitas dar el apellido para describir la duda. Pregunta al destinatario qué versiones y formatos quiere revisar."],
        ],
      },
    },
  },
];

export const seedPosts: Post[] = locales.flatMap((locale) =>
  articles.map(({ slug, topic, cover, publishedAt, copy }) => {
    const { title, description, sections } = copy[locale];
    return {
      id: `seed-${locale}-${slug}`,
      locale,
      slug,
      title,
      topic,
      cover,
      alt: covers[cover][locale],
      body: sections.map(([heading, paragraph]) => `${heading}\n${paragraph}`).join("\n\n"),
      sources: sources[locale],
      service: topicIds[topic],
      seoTitle: title,
      description,
      publishedAt,
      published: false,
    };
  }),
  ...draftPosts,
);
