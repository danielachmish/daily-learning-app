import type { Language } from '@daily-learning/shared';

/**
 * Every user-facing string in the app, in both languages, resolved
 * through t(language) instead of scattered hardcoded Hebrew literals.
 * Both `he` and `en` are typed against the same AppStrings interface, so
 * TypeScript itself catches a screen added in one language and forgotten
 * in the other.
 *
 * Dynamic pieces (a count, a streak, a link) are functions instead of
 * plain strings so each language can order its words differently, not
 * just substitute a value into a fixed slot.
 */
export interface AppStrings {
  common: {
    error: string;
    ok: string;
    cancel: string;
    anonymous: string;
  };
  login: {
    emailPlaceholder: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    missingFields: string;
    submit: string;
    noAccount: string;
    registerLink: string;
  };
  chooseTrack: {
    firstTimeTitle: string;
    firstTimeSubtitle: string;
    changeTitle: string;
    changeSubtitle: string;
    men: string;
    women: string;
    menNote: string;
    womenNote: string;
    current: string;
    saved: string;
  };
  register: {
    title: string;
    fullNamePlaceholder: string;
    phonePlaceholder: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    trackLabel: string;
    trackMen: string;
    trackWomen: string;
    languageLabel: string;
    languageHebrew: string;
    languageEnglish: string;
    missingFields: string;
    submit: string;
    haveAccount: string;
    loginLink: string;
    legalPrefix: string;
    termsOfUse: string;
    legalAnd: string;
    privacyPolicy: string;
  };
  about: {
    title: string;
    privacyPolicy: string;
    termsOfUse: string;
    accessibilityStatement: string;
    credit: string;
  };
  blocked: {
    title: string;
    subtitle: string;
    signOut: string;
  };
  paywall: {
    title: string;
    subtitle: string;
    pricesLoadError: (message: string) => string;
    monthlyPlanTitle: string;
    monthlyPlanPrice: (price: string) => string;
    yearlyPlanTitle: string;
    yearlyPlanPrice: (price: string) => string;
    checkoutErrorTitle: string;
    signOut: string;
    trialBadge: (days: number) => string;
    monthlyTrialPrice: (days: number, price: string) => string;
    yearlyTrialPrice: (days: number, price: string) => string;
    trialNote: string;
  };
  dailyLesson: {
    prevDay: string;
    nextDay: string;
    shareLink: string;
    noLessonForDate: string;
    todayTitle: string;
    otherDayTitle: string;
    trackChip: { men: string; women: string };
    zoomButton: string;
    downloadButton: string;
    zoomIn: string;
    zoomOut: string;
    closeViewer: string;
    streakTitle: (days: number) => string;
    streakNote: string;
    streakDoneNote: string;
    dedicateTitle: { men: string; women: string };
    dedicateNote: string;
    completeButton: string;
    completeOtherDayButton: string;
    completedButton: string;
    encouragementMessages: (streak?: number) => string[];
    dedicationsLinkWithCount: (count: number) => string;
    credit: string;
    shareMessage: (link: string) => string;
  };
  renewalReminder: {
    endingTomorrow: string;
    endingInDays: (daysLeft: number) => string;
    renewNow: string;
  };
  trialBanner: {
    daysLeft: (days: number) => string;
    lastDay: string;
    firstChargeOn: (date: string) => string;
    cancel: string;
    canceled: (date: string) => string;
    confirmTitle: string;
    confirmMessage: (date: string) => string;
    confirmYes: string;
    confirmNo: string;
    cancelErrorTitle: string;
  };
  myDedications: {
    title: string;
    newDedicationLink: string;
    emptyText: string;
    published: string;
    payNowButton: string;
    deleteButton: string;
    deleteConfirmTitle: string;
    deleteConfirmMessage: string;
    deleteConfirmButton: string;
  };
  createDedication: {
    title: string;
    dateLabel: string;
    durationLabel: string;
    loadingOptions: string;
    noOptionsAvailable: string;
    typeLabel: string;
    textLabel: string;
    donorLabel: string;
    submitButton: string;
    missingText: string;
    missingDuration: string;
    savedMessage: string;
    payNowButton: string;
    myDedicationsLink: string;
  };
  recentDedications: {
    title: string;
    otherDayTitle: string;
    newDedicationLink: string;
    emptyText: string;
    donorPrefix: (name: string) => string;
  };
  calendar: {
    weekdayLabels: string[];
    monthLabels: string[];
    legendCompleted: string;
    legendMissed: string;
    legendToday: string;
    title: string;
    subtitle: string;
    daysThisMonth: string;
    daysOtherMonth: string;
    streakLabel: string;
    catchUpNote: string;
    prevMonth: string;
    nextMonth: string;
  };
  hebrewCalendar: {
    /** Nisan first; the 12th is Adar in a common year. */
    months: string[];
    adarI: string;
    adarII: string;
    weekdays: string[];
    /** The 54 weekly portions, in order. */
    portions: string[];
    portion: (name: string) => string;
  };
  nav: {
    today: string;
    calendar: string;
    dedications: string;
    account: string;
    back: string;
  };
  account: {
    title: string;
    trackQuestion: string;
    myDedications: string;
    share: string;
    about: string;
    signOut: string;
  };
  notificationSettings: {
    title: string;
    enableLabel: string;
    timeLabel: string;
    savedText: string;
    saveButton: string;
    genericSaveError: string;
  };
  payment: {
    missingDetails: string;
    headerTitle: string;
    cancel: string;
    payButton: string;
    paymentNotCompleted: string;
    confirming: string;
    success: string;
    timeoutMessage: string;
    backToHome: string;
    trialToday: (chargeDate: string) => string;
    trialButton: string;
  };
  paymentNativeFallback: {
    title: string;
    body: string;
    back: string;
  };
  home: {
    profileLoadError: string;
  };
  dedicationTypes: {
    memory: string;
    healing: string;
    success: string;
    marriage: string;
    thanks: string;
    other: string;
  };
  paymentStatus: {
    pending: string;
    paid: string;
    failed: string;
    refunded: string;
  };
  installPrompt: {
    title: string;
    message: string;
    installButton: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    gotIt: string;
    inAppTitle: string;
    inAppMessage: string;
    copyLink: string;
    linkCopied: string;
    notNow: string;
  };
  approvalStatus: {
    pending: string;
    approved: string;
    rejected: string;
    hidden: string;
  };
}

const encouragementBase = {
  he: ['כל הכבוד! עוד יום של לימוד.', 'המשכת היום, זה מה שבונה התמדה.'],
  en: ['Well done! Another day of learning.', "You showed up today — that's what builds consistency."],
};

const he: AppStrings = {
  common: {
    error: 'שגיאה',
    ok: 'אישור',
    cancel: 'ביטול',
    anonymous: 'אנונימי',
  },
  login: {
    emailPlaceholder: 'אימייל',
    passwordPlaceholder: 'סיסמה',
    showPassword: 'הצגת הסיסמה',
    hidePassword: 'הסתרת הסיסמה',
    missingFields: 'נא למלא אימייל וסיסמה.',
    submit: 'כניסה ללימוד של היום',
    noAccount: 'עוד אין לך חשבון?',
    registerLink: 'להרשמה',
  },
  chooseTrack: {
    firstTimeTitle: 'באיזה מסלול תרצה/י ללמוד?',
    firstTimeSubtitle: 'הלימוד היומי מותאם בנפרד לגברים ולנשים. אפשר לשנות את הבחירה בכל זמן.',
    changeTitle: 'מסלול הלימוד',
    changeSubtitle: 'בחר/י את המסלול שהלימוד היומי יוצג לפיו.',
    men: 'גברים',
    women: 'נשים',
    menNote: 'החוברת של מסלול הגברים',
    womenNote: 'החוברת של מסלול הנשים',
    current: 'המסלול שלך עכשיו',
    saved: 'המסלול עודכן.',
  },
  register: {
    title: 'הרשמה',
    fullNamePlaceholder: 'שם מלא',
    phonePlaceholder: 'טלפון',
    emailPlaceholder: 'אימייל',
    passwordPlaceholder: 'סיסמה',
    trackLabel: 'מסלול',
    trackMen: 'גברים',
    trackWomen: 'נשים',
    languageLabel: 'שפה',
    languageHebrew: 'עברית',
    languageEnglish: 'English',
    missingFields: 'נא למלא את כל השדות.',
    submit: 'הרשמה',
    haveAccount: 'כבר יש לך חשבון?',
    loginLink: 'לכניסה',
    legalPrefix: 'בהרשמה אני מסכים/ה ל ',
    termsOfUse: 'תנאי השימוש',
    legalAnd: ' ול ',
    privacyPolicy: 'מדיניות הפרטיות',
  },
  about: {
    title: 'אודות ומידע משפטי',
    privacyPolicy: 'מדיניות פרטיות',
    termsOfUse: 'תנאי שימוש',
    accessibilityStatement: 'הצהרת נגישות',
    credit: 'נבנה ע"י דניאל לחמיש',
  },
  blocked: {
    title: 'החשבון שלך חסום',
    subtitle: 'לפרטים נוספים יש לפנות לתמיכה.',
    signOut: 'התנתק/י',
  },
  paywall: {
    title: 'בחר/י מנוי',
    subtitle: 'לצפייה רציפה בלימוד היומי.',
    pricesLoadError: (message) => `שגיאה בטעינת המחירים: ${message}`,
    monthlyPlanTitle: 'מנוי חודשי',
    monthlyPlanPrice: (price) => `₪${price} / חודש`,
    yearlyPlanTitle: 'מנוי שנתי',
    yearlyPlanPrice: (price) => `₪${price} / שנה`,
    checkoutErrorTitle: 'שגיאה',
    signOut: 'התנתק/י',
    trialBadge: (days) => (days === 7 ? 'שבוע ראשון חינם' : `${days} ימים ראשונים חינם`),
    monthlyTrialPrice: (days, price) => `${days} ימים חינם, אח״כ ₪${price} / חודש`,
    yearlyTrialPrice: (days, price) => `${days} ימים חינם, אח״כ ₪${price} / שנה`,
    trialNote: 'לא תחויב/י היום. אפשר לבטל בכל רגע במהלך תקופת הניסיון — בלי תשלום.',
  },
  dailyLesson: {
    prevDay: 'יום קודם',
    nextDay: 'יום הבא',
    shareLink: 'שיתוף',
    noLessonForDate: 'לא קיים לימוד לתאריך זה.',
    todayTitle: 'הלימוד של היום',
    otherDayTitle: 'הלימוד היומי',
    trackChip: { men: 'מסלול גברים', women: 'מסלול נשים' },
    zoomButton: 'הגדלה',
    downloadButton: 'הורדה',
    zoomIn: 'הגדלת התצוגה',
    zoomOut: 'הקטנת התצוגה',
    closeViewer: 'סגירה',
    streakTitle: (days) => (days === 1 ? 'יום אחד ברצף' : `${days} ימים ברצף`),
    streakNote: 'לומדים היום, וממשיכים את הקביעות',
    streakDoneNote: 'הלימוד של היום הושלם. נתראה מחר',
    dedicateTitle: { men: 'הקדש את הלימוד', women: 'הקדישי את הלימוד' },
    dedicateNote: 'לעילוי נשמת, לרפואה או להצלחה',
    completeButton: 'סיימתי את הלימוד של היום',
    completeOtherDayButton: 'סיימתי את הלימוד',
    completedButton: 'הושלם',
    encouragementMessages: (streak) => [
      encouragementBase.he[0],
      ...(streak ? [`רצף של ${streak} ימים — מדהים!`] : []),
      encouragementBase.he[1],
    ],
    dedicationsLinkWithCount: (count) => `הלימוד מוקדש על ידי ${count} מקדישים`,
    credit: 'נבנה ע"י דניאל לחמיש',
    shareMessage: (link) => `הצטרפו אליי ללימוד היומי!\n${link}`,
  },
  renewalReminder: {
    endingTomorrow: 'המנוי השנתי שלך מסתיים מחר!',
    endingInDays: (daysLeft) => `המנוי השנתי שלך מסתיים בעוד ${daysLeft} ימים.`,
    renewNow: 'חדש/י עכשיו',
  },
  trialBanner: {
    daysLeft: (days) => `תקופת הניסיון: נותרו ${days} ימים`,
    lastDay: 'היום היום האחרון של תקופת הניסיון',
    firstChargeOn: (date) => `החיוב הראשון ב-${date}`,
    cancel: 'ביטול המנוי',
    canceled: (date) => `המנוי בוטל. הגישה פתוחה עד ${date}.`,
    confirmTitle: 'לבטל את המנוי?',
    confirmMessage: (date) => `הוראת הקבע תבוטל ולא יבוצע חיוב. הגישה תישאר פתוחה עד ${date}.`,
    confirmYes: 'כן, לבטל',
    confirmNo: 'השאר/י את המנוי',
    cancelErrorTitle: 'הביטול לא הצליח',
  },
  myDedications: {
    title: 'ההקדשות שלי',
    newDedicationLink: 'להקדשה חדשה',
    emptyText: 'עדיין אין לך הקדשות.',
    published: 'פורסם',
    payNowButton: 'שלם/י עכשיו',
    deleteButton: 'מחק/י',
    deleteConfirmTitle: 'מחיקת הקדשה',
    deleteConfirmMessage: 'למחוק את ההקדשה הזו? לא ניתן לשחזר.',
    deleteConfirmButton: 'מחק/י',
  },
  createDedication: {
    title: 'הקדשת לימוד',
    dateLabel: 'תאריך ההקדשה',
    durationLabel: 'למשך כמה זמן',
    loadingOptions: 'טוען אפשרויות…',
    noOptionsAvailable: 'אין כרגע אפשרויות הקדשה זמינות.',
    typeLabel: 'סוג ההקדשה',
    textLabel: 'נוסח ההקדשה',
    donorLabel: 'שם המקדיש (אופציונלי)',
    submitButton: 'הקדש/י',
    missingText: 'נא להזין נוסח הקדשה.',
    missingDuration: 'נא לבחור למשך כמה זמן ההקדשה.',
    savedMessage: 'ההקדשה נשמרה! היא תופיע לאחר תשלום ואישור מנהל.',
    payNowButton: 'שלם/י עכשיו',
    myDedicationsLink: 'ההקדשות שלי',
  },
  recentDedications: {
    title: 'הלימוד היום מוקדש',
    otherDayTitle: 'הלימוד מוקדש',
    newDedicationLink: 'להקדשה חדשה',
    emptyText: 'אין עדיין הקדשות ליום זה.',
    donorPrefix: (name) => `מאת: ${name}`,
  },
  calendar: {
    weekdayLabels: ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'],
    monthLabels: [
      'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
      'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר',
    ],
    legendCompleted: 'למדתי',
    legendMissed: 'אפשר להשלים',
    legendToday: 'היום',
    title: 'לוח הלימוד שלי',
    subtitle: 'כל יום שלמדת נצבע בטורקיז',
    daysThisMonth: 'ימים שלמדת החודש',
    daysOtherMonth: 'ימים שלמדת בחודש זה',
    streakLabel: 'ימים ברצף, עד היום',
    catchUpNote: 'יום שפספסת? לוחצים עליו, ואפשר להשלים את הלימוד שלו.',
    prevMonth: 'חודש קודם',
    nextMonth: 'חודש הבא',
  },
  hebrewCalendar: {
    months: [
      'ניסן', 'אייר', 'סיוון', 'תמוז', 'אב', 'אלול', 'תשרי',
      'חשוון', 'כסלו', 'טבת', 'שבט', 'אדר',
    ],
    adarI: 'אדר א׳',
    adarII: 'אדר ב׳',
    weekdays: ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'],
    portions: [
      'בראשית', 'נח', 'לך לך', 'וירא', 'חיי שרה', 'תולדות', 'ויצא',
      'וישלח', 'וישב', 'מקץ', 'ויגש', 'ויחי', 'שמות', 'וארא',
      'בא', 'בשלח', 'יתרו', 'משפטים', 'תרומה', 'תצוה', 'כי תשא',
      'ויקהל', 'פקודי', 'ויקרא', 'צו', 'שמיני', 'תזריע', 'מצורע',
      'אחרי מות', 'קדושים', 'אמור', 'בהר', 'בחוקותי', 'במדבר', 'נשא',
      'בהעלותך', 'שלח', 'קרח', 'חוקת', 'בלק', 'פינחס', 'מטות',
      'מסעי', 'דברים', 'ואתחנן', 'עקב', 'ראה', 'שופטים', 'כי תצא',
      'כי תבוא', 'ניצבים', 'וילך', 'האזינו', 'וזאת הברכה',
    ],
    portion: (name) => `פרשת ${name}`,
  },
  nav: {
    today: 'היום',
    calendar: 'לוח שנה',
    dedications: 'הקדשות',
    account: 'החשבון',
    back: 'חזרה',
  },
  account: {
    title: 'החשבון שלי',
    trackQuestion: 'באיזה מסלול ללמוד?',
    myDedications: 'ההקדשות שלי',
    share: 'שיתוף עם חברים',
    about: 'אודות ומידע משפטי',
    signOut: 'יציאה מהחשבון',
  },
  notificationSettings: {
    title: 'תזכורת יומית',
    enableLabel: 'הפעלת תזכורת',
    timeLabel: 'שעת תזכורת',
    savedText: 'ההגדרות נשמרו.',
    saveButton: 'שמור',
    genericSaveError: 'אירעה שגיאה בשמירת ההגדרות.',
  },
  payment: {
    missingDetails: 'חסרים פרטי תשלום. יש לחזור ולנסות שוב.',
    headerTitle: 'תשלום מאובטח',
    cancel: 'ביטול',
    payButton: 'בצע תשלום',
    paymentNotCompleted: 'התשלום לא הושלם.',
    confirming: 'מוודא מול חברת הסליקה שהתשלום התקבל…',
    success: 'התשלום התקבל בהצלחה!',
    timeoutMessage: 'עדיין מעבדים את התשלום — זה יכול לקחת כמה דקות. אפשר לחזור למסך הראשי ולבדוק שוב בהמשך.',
    backToHome: 'חזרה למסך הראשי',
    trialToday: (chargeDate) => `לתשלום היום: ₪0 · החיוב הראשון ב-${chargeDate}`,
    trialButton: 'התחל/י את תקופת הניסיון',
  },
  paymentNativeFallback: {
    title: 'התשלום זמין כרגע בגרסת האתר',
    body: 'כדי להשלים את התשלום, יש להיכנס לאפליקציה דרך הדפדפן (אותה כתובת בה נרשמת).',
    back: 'חזרה',
  },
  home: {
    profileLoadError: 'לא הצלחנו לטעון את הפרופיל שלך. נסה/י להתחבר מחדש.',
  },
  dedicationTypes: {
    memory: 'לעילוי נשמת',
    healing: 'לרפואה',
    success: 'להצלחה',
    marriage: 'לזיווג',
    thanks: 'הודיה',
    other: 'אחר',
  },
  paymentStatus: {
    pending: 'ממתין לתשלום',
    paid: 'שולם',
    failed: 'נכשל',
    refunded: 'הוחזר',
  },
  installPrompt: {
    title: 'התקנת האפליקציה',
    message: 'הוסיפו את "לימוד יומי" למסך הבית ותיכנסו בלחיצה אחת, כמו כל אפליקציה',
    installButton: 'התקנה',
    iosTitle: 'הוספה למסך הבית',
    iosStep1: 'לוחצים על כפתור השיתוף בתחתית המסך',
    iosStep2: 'בוחרים "הוספה למסך הבית"',
    iosStep3: 'לוחצים "הוסף" בפינה העליונה',
    gotIt: 'הבנתי',
    inAppTitle: 'פתחו בדפדפן כדי להתקין',
    inAppMessage:
      'הקישור נפתח בתוך אפליקציה אחרת (כמו ווצאפ), ומשם אי אפשר להוסיף למסך הבית. לחצו על ⋯ בפינת המסך ובחרו "פתח בדפדפן", או העתיקו את הקישור והדביקו אותו בדפדפן.',
    copyLink: 'העתקת הקישור',
    linkCopied: 'הקישור הועתק',
    notNow: 'לא עכשיו',
  },
  approvalStatus: {
    pending: 'ממתין לאישור',
    approved: 'מאושר',
    rejected: 'נדחה',
    hidden: 'מוסתר',
  },
};

const en: AppStrings = {
  common: {
    error: 'Error',
    ok: 'OK',
    cancel: 'Cancel',
    anonymous: 'Anonymous',
  },
  login: {
    emailPlaceholder: 'Email',
    passwordPlaceholder: 'Password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    missingFields: 'Please enter an email and password.',
    submit: "Log in to today's lesson",
    noAccount: "Don't have an account?",
    registerLink: 'Sign up',
  },
  chooseTrack: {
    firstTimeTitle: 'Which track would you like to learn?',
    firstTimeSubtitle: 'The daily lesson is prepared separately for men and for women. You can change this at any time.',
    changeTitle: 'Learning track',
    changeSubtitle: 'Choose the track the daily lesson is shown for.',
    men: 'Men',
    women: 'Women',
    menNote: "The men's track booklet",
    womenNote: "The women's track booklet",
    current: 'Your track now',
    saved: 'Track updated.',
  },
  register: {
    title: 'Sign up',
    fullNamePlaceholder: 'Full name',
    phonePlaceholder: 'Phone',
    emailPlaceholder: 'Email',
    passwordPlaceholder: 'Password',
    trackLabel: 'Track',
    trackMen: 'Men',
    trackWomen: 'Women',
    languageLabel: 'Language',
    languageHebrew: 'עברית',
    languageEnglish: 'English',
    missingFields: 'Please fill in all fields.',
    submit: 'Sign up',
    haveAccount: 'Already have an account?',
    loginLink: 'Log in',
    legalPrefix: 'By signing up you agree to the ',
    termsOfUse: 'Terms of use',
    legalAnd: ' and the ',
    privacyPolicy: 'Privacy policy',
  },
  about: {
    title: 'About and legal',
    privacyPolicy: 'Privacy policy',
    termsOfUse: 'Terms of use',
    accessibilityStatement: 'Accessibility statement',
    credit: 'Built by Daniel Achmish',
  },
  blocked: {
    title: 'Your account is blocked',
    subtitle: 'Please contact support for more details.',
    signOut: 'Sign out',
  },
  paywall: {
    title: 'Choose a subscription',
    subtitle: 'For uninterrupted access to the daily lesson.',
    pricesLoadError: (message) => `Error loading prices: ${message}`,
    monthlyPlanTitle: 'Monthly subscription',
    monthlyPlanPrice: (price) => `₪${price} / month`,
    yearlyPlanTitle: 'Yearly subscription',
    yearlyPlanPrice: (price) => `₪${price} / year`,
    checkoutErrorTitle: 'Error',
    signOut: 'Sign out',
    trialBadge: (days) => (days === 7 ? 'First week free' : `First ${days} days free`),
    monthlyTrialPrice: (days, price) => `${days} days free, then ₪${price} / month`,
    yearlyTrialPrice: (days, price) => `${days} days free, then ₪${price} / year`,
    trialNote: "You won't be charged today. Cancel anytime during the trial — no charge.",
  },
  dailyLesson: {
    prevDay: 'Previous day',
    nextDay: 'Next day',
    shareLink: 'Share',
    noLessonForDate: 'No lesson exists for this date.',
    todayTitle: "Today's lesson",
    otherDayTitle: 'Daily lesson',
    trackChip: { men: "Men's track", women: "Women's track" },
    zoomButton: 'Enlarge',
    downloadButton: 'Download',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    closeViewer: 'Close',
    streakTitle: (days) => (days === 1 ? '1 day in a row' : `${days} days in a row`),
    streakNote: 'Learn today and keep it going',
    streakDoneNote: "Today's lesson is done. See you tomorrow",
    dedicateTitle: { men: 'Dedicate the lesson', women: 'Dedicate the lesson' },
    dedicateNote: 'In memory, for healing or for success',
    completeButton: "I finished today's lesson",
    completeOtherDayButton: 'I finished the lesson',
    completedButton: 'Completed',
    encouragementMessages: (streak) => [
      encouragementBase.en[0],
      ...(streak ? [`A streak of ${streak} days — amazing!`] : []),
      encouragementBase.en[1],
    ],
    dedicationsLinkWithCount: (count) => `This lesson is dedicated by ${count} people`,
    credit: 'Built by Daniel Achmish',
    shareMessage: (link) => `Join me for the daily lesson!\n${link}`,
  },
  renewalReminder: {
    endingTomorrow: 'Your yearly subscription ends tomorrow!',
    endingInDays: (daysLeft) => `Your yearly subscription ends in ${daysLeft} days.`,
    renewNow: 'Renew now',
  },
  trialBanner: {
    daysLeft: (days) => `Free trial: ${days} days left`,
    lastDay: 'Today is the last day of your free trial',
    firstChargeOn: (date) => `First charge on ${date}`,
    cancel: 'Cancel subscription',
    canceled: (date) => `Subscription canceled. Access stays open until ${date}.`,
    confirmTitle: 'Cancel your subscription?',
    confirmMessage: (date) => `The standing order will be canceled and you won't be charged. Access stays open until ${date}.`,
    confirmYes: 'Yes, cancel',
    confirmNo: 'Keep subscription',
    cancelErrorTitle: 'Cancellation failed',
  },
  myDedications: {
    title: 'My dedications',
    newDedicationLink: 'New dedication',
    emptyText: "You don't have any dedications yet.",
    published: 'Published',
    payNowButton: 'Pay now',
    deleteButton: 'Delete',
    deleteConfirmTitle: 'Delete dedication',
    deleteConfirmMessage: 'Delete this dedication? This cannot be undone.',
    deleteConfirmButton: 'Delete',
  },
  createDedication: {
    title: 'Dedicate a lesson',
    dateLabel: 'Dedication date',
    durationLabel: 'For how long',
    loadingOptions: 'Loading options…',
    noOptionsAvailable: 'No dedication options are available right now.',
    typeLabel: 'Dedication type',
    textLabel: 'Dedication text',
    donorLabel: 'Donor name (optional)',
    submitButton: 'Dedicate',
    missingText: 'Please enter the dedication text.',
    missingDuration: 'Please choose how long the dedication should run.',
    savedMessage: 'The dedication was saved! It will appear once paid and approved.',
    payNowButton: 'Pay now',
    myDedicationsLink: 'My dedications',
  },
  recentDedications: {
    title: "Today's lesson is dedicated",
    otherDayTitle: 'The lesson is dedicated',
    newDedicationLink: 'New dedication',
    emptyText: 'No dedications for this day yet.',
    donorPrefix: (name) => `From: ${name}`,
  },
  calendar: {
    weekdayLabels: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
    monthLabels: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],
    legendCompleted: 'Learned',
    legendMissed: 'Can catch up',
    legendToday: 'Today',
    title: 'My learning calendar',
    subtitle: 'Every day you learned turns turquoise',
    daysThisMonth: 'days learned this month',
    daysOtherMonth: 'days learned in this month',
    streakLabel: 'days in a row, up to today',
    catchUpNote: 'Missed a day? Tap it to catch up on its lesson.',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
  },
  hebrewCalendar: {
    months: [
      'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul', 'Tishrei',
      'Cheshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar',
    ],
    adarI: 'Adar I',
    adarII: 'Adar II',
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Shabbat'],
    portions: [
      'Bereshit', 'Noach', 'Lech Lecha', 'Vayera', 'Chayei Sarah', 'Toldot', 'Vayetzei',
      'Vayishlach', 'Vayeshev', 'Miketz', 'Vayigash', 'Vayechi', 'Shemot', 'Vaera',
      'Bo', 'Beshalach', 'Yitro', 'Mishpatim', 'Terumah', 'Tetzaveh', 'Ki Tisa',
      'Vayakhel', 'Pekudei', 'Vayikra', 'Tzav', 'Shemini', 'Tazria', 'Metzora',
      'Acharei Mot', 'Kedoshim', 'Emor', 'Behar', 'Bechukotai', 'Bamidbar', 'Naso',
      'Behaalotecha', 'Shelach', 'Korach', 'Chukat', 'Balak', 'Pinchas', 'Matot',
      'Masei', 'Devarim', 'Vaetchanan', 'Eikev', "Re'eh", 'Shoftim', 'Ki Teitzei',
      'Ki Tavo', 'Nitzavim', 'Vayelech', "Ha'azinu", "V'Zot HaBracha",
    ],
    portion: (name) => `Parashat ${name}`,
  },
  nav: {
    today: 'Today',
    calendar: 'Calendar',
    dedications: 'Dedications',
    account: 'Account',
    back: 'Back',
  },
  account: {
    title: 'My account',
    trackQuestion: 'Which track would you like to learn?',
    myDedications: 'My dedications',
    share: 'Share with friends',
    about: 'About and legal',
    signOut: 'Sign out',
  },
  notificationSettings: {
    title: 'Daily reminder',
    enableLabel: 'Enable reminder',
    timeLabel: 'Reminder time',
    savedText: 'Settings saved.',
    saveButton: 'Save',
    genericSaveError: 'Something went wrong saving the settings.',
  },
  payment: {
    missingDetails: 'Payment details are missing. Please go back and try again.',
    headerTitle: 'Secure payment',
    cancel: 'Cancel',
    payButton: 'Pay',
    paymentNotCompleted: 'The payment was not completed.',
    confirming: 'Confirming with the payment processor that the payment went through…',
    success: 'Payment received!',
    timeoutMessage:
      "The payment is still being processed — this can take a few minutes. You can go back to the main screen and check again later.",
    backToHome: 'Back to the main screen',
    trialToday: (chargeDate) => `Due today: ₪0 · First charge on ${chargeDate}`,
    trialButton: 'Start free trial',
  },
  paymentNativeFallback: {
    title: 'Payment is currently available on the website version',
    body: 'To complete the payment, open the app in your browser (the same address you signed up at).',
    back: 'Back',
  },
  home: {
    profileLoadError: "We couldn't load your profile. Please try logging in again.",
  },
  dedicationTypes: {
    memory: 'In memory of',
    healing: 'For healing',
    success: 'For success',
    marriage: 'For a match',
    thanks: 'In gratitude',
    other: 'Other',
  },
  paymentStatus: {
    pending: 'Payment pending',
    paid: 'Paid',
    failed: 'Failed',
    refunded: 'Refunded',
  },
  installPrompt: {
    title: 'Install the app',
    message: 'Add "Daily Learning" to your home screen and open it with one tap, like any app',
    installButton: 'Install',
    iosTitle: 'Add to Home Screen',
    iosStep1: 'Tap the Share button at the bottom of the screen',
    iosStep2: 'Choose "Add to Home Screen"',
    iosStep3: 'Tap "Add" in the top corner',
    gotIt: 'Got it',
    inAppTitle: 'Open in your browser to install',
    inAppMessage:
      'This link opened inside another app (like WhatsApp), which cannot add it to your home screen. Tap ⋯ in the corner and choose "Open in browser", or copy the link and paste it into your browser.',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    notNow: 'Not now',
  },
  approvalStatus: {
    pending: 'Pending approval',
    approved: 'Approved',
    rejected: 'Rejected',
    hidden: 'Hidden',
  },
};

const DICTIONARIES: Record<Language, AppStrings> = { he, en };

export function t(language: Language): AppStrings {
  return DICTIONARIES[language];
}
