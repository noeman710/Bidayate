import { translate, type Locale, type Text } from "@/content/routes";

const copy = {
  title0: ["How can we contact you?", "كيف يمكننا التواصل معك؟", "Comment pouvons-nous vous joindre ?", "¿Cómo podemos contactarte?"],
  title1: ["Tell us about your plans", "أخبرنا عن خططك", "Parlez-nous de vos projets", "Cuéntanos tus planes"],
  title2: ["Tell us about your current situation", "أخبرنا عن وضعك الحالي", "Parlez-nous de votre situation actuelle", "Cuéntanos tu situación actual"],
  title3: ["Review your request", "راجع طلبك", "Vérifiez votre demande", "Revisa tu solicitud"],
  rail0: ["Contact details", "بيانات الاتصال", "Coordonnées", "Datos de contacto"],
  rail1: ["Your project", "مشروعك وخططك", "Votre projet", "Tu proyecto"],
  rail2: ["Your profile", "وضعك الحالي", "Votre situation", "Tu situación"],
  rail3: ["Review and submit", "المراجعة والإرسال", "Vérifier et envoyer", "Revisar y enviar"],

  sumName: ["Name", "الاسم", "Nom", "Nombre"],
  sumRole: ["Form for", "النموذج مخصص", "Formulaire pour", "Formulario para"],
  sumEmail: ["Email", "البريد الإلكتروني", "E-mail", "Correo"],
  sumPhone: ["Phone", "الهاتف", "Téléphone", "Teléfono"],
  sumContact: ["Contact by", "وسيلة التواصل", "Contact par", "Contacto por"],
  sumTiming: ["When", "الموعد", "Quand", "Cuándo"],
  sumNationality: ["Nationality", "الجنسية", "Nationalité", "Nacionalidad"],
  sumResidence: ["Lives in", "بلد الإقامة", "Pays de résidence", "Vive en"],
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
