import { translate, type Locale, type Text } from "@/content/routes";

const copy = {
  title0: ["Let’s get to know you", "لنتعرّف عليك", "Faisons connaissance", "Empecemos por conocerte"],
  title1: ["What are you planning?", "ما هي خططك؟", "Quels sont vos projets ?", "¿Qué tienes en mente?"],
  title2: ["Almost there", "اقتربنا من النهاية", "On y est presque", "Ya casi estamos"],
  title3: ["Does everything look right?", "هل كل شيء صحيح؟", "Tout est correct ?", "¿Está todo bien?"],
  rail0: ["How to reach you", "كيف نتواصل معك", "Comment vous joindre", "Cómo contactarte"],
  rail1: ["What you need", "ما تحتاجه", "Votre besoin", "Lo que necesitas"],
  rail2: ["A little context", "بعض التفاصيل", "Un peu de contexte", "Un poco de contexto"],
  rail3: ["Check and send", "راجع وأرسل", "Vérifier et envoyer", "Revisar y enviar"],

  sumName: ["Name", "الاسم", "Nom", "Nombre"],
  sumRole: ["Form for", "النموذج مخصص", "Formulaire pour", "Formulario para"],
  sumEmail: ["Email", "البريد الإلكتروني", "E-mail", "Correo"],
  sumPhone: ["Phone", "الهاتف", "Téléphone", "Teléfono"],
  sumLanguage: ["Language", "اللغة", "Langue", "Idioma"],
  sumCategory: ["Service", "الخدمة", "Service", "Servicio"],
  sumPurpose: ["Service", "الخدمة", "Service", "Servicio"],
  sumVisaType: ["Visa type", "نوع التأشيرة", "Type de visa", "Tipo de visado"],
  sumDestination: ["Destination", "الوجهة", "Destination", "Destino"],
  sumVisa: ["Previous visa", "تأشيرة سابقة", "Visa précédent", "Visado anterior"],
  sumGoal: ["Reason", "السبب", "Motif", "Motivo"],
  sumAssistance: ["Assistance", "نوع المساعدة", "Assistance", "Asistencia"],
  sumRelative: ["Relationship", "صلة القرابة", "Lien de parenté", "Parentesco"],
  sumStage: ["Stage", "المرحلة", "Étape", "Etapa"],
  sumProfile: ["Situation", "الوضع الحالي", "Situation", "Situación"],
  sumDetails: ["Details", "التفاصيل", "Détails", "Detalles"],
  sumLocation: ["Location", "المكان", "Lieu", "Lugar"],
  sumTools: ["Tools", "الأدوات", "Outils", "Herramientas"],
  sumNotes: ["Notes", "ملاحظات", "Remarques", "Notas"],
  sumConsent: ["Consent", "الموافقة", "Consentement", "Consentimiento"],
  sumOther: ["More information", "معلومات أخرى", "Autres informations", "Más información"],
} satisfies Record<string, Text>;

export type WizardKey = keyof typeof copy;
export const wizardText = (l: Locale, key: WizardKey) => translate(l, copy[key]);
export const isWizardKey = (key: string): key is WizardKey => Object.hasOwn(copy, key);
