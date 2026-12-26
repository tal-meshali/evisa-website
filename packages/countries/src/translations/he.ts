/**
 * Hebrew for everything a traveler reads in the country configs: English source string -> Hebrew.
 *
 * The configs stay English only. The registry looks each text up here when it loads (`addHebrew` in
 * ./apply) and fills `he`, so a translation can be corrected without a new config version. A text with no entry stays
 * English only; a test fails when a traveler-visible text of a current config has none. Portal steps are for our
 * staff and are not translated.
 *
 * Style: plural address, no gendered first person in statements, no exclamation marks. Answers that go on a government
 * form are typed in English letters, so hints of those questions say so. `adjective` ("Moroccan") maps to the
 * country's name, because Hebrew copy reads "ממשלת מרוקו".
 *
 * Declarations: what a traveler accepted is stored as a hash of the text shown. When you change the Hebrew of a
 * declaration, bump that declaration's version in the config, like any wording change (a test holds the hashes).
 * The declaration wording is a draft for the lawyer, like the English.
 */
import { SERVICE_DECLARATION_KEYS, serviceDeclarations, serviceDeclarationsV1 } from '../service-declarations';
import { independentFaqs } from '../common-content';

type Catalog = Record<string, string>;

const COUNTRIES: Catalog = {
  Morocco: 'מרוקו',
  Moroccan: 'מרוקו',
  'Sri Lanka': 'סרי לנקה',
  'Sri Lankan': 'סרי לנקה',
  Vietnam: 'וייטנאם',
  Vietnamese: 'וייטנאם',
  Tanzania: 'טנזניה',
  Tanzanian: 'טנזניה',
  India: 'הודו',
  Indian: 'הודו',
};

/** The photo background, which the site puts into its own sentence ("על רקע {background}"). */
const PHOTO_BACKGROUNDS: Catalog = { white: 'לבן', 'plain white': 'לבן חלק' };

const SUMMARIES: Catalog = {
  'An electronic visa for short tourist visits to Morocco. We check your application and file it for you.':
    'ויזה אלקטרונית לביקורי תיירות קצרים במרוקו. אנחנו בודקים את הבקשה ומגישים אותה עבורכם.',
  'An electronic travel authorization (ETA) for short tourist visits to Sri Lanka. We check your application and file it for you.':
    'אישור נסיעה אלקטרוני (ETA) לביקורי תיירות קצרים בסרי לנקה. אנחנו בודקים את הבקשה ומגישים אותה עבורכם.',
  'An electronic visa for stays of up to 90 days in Vietnam. Each traveler gets their own application. We check it and file it for you.':
    'ויזה אלקטרונית לשהייה של עד 90 ימים בווייטנאם. לכל נוסע מוגשת בקשה נפרדת. אנחנו בודקים אותה ומגישים אותה עבורכם.',
  'We do not file Tanzania visa applications yet. Until we do, apply on the official government site.':
    'אנחנו עדיין לא מגישים בקשות ויזה לטנזניה. עד אז אפשר להגיש בקשה באתר הממשלתי הרשמי.',
  'We do not file India e-Visa applications yet. Until we do, apply on the official government site.':
    'אנחנו עדיין לא מגישים בקשות לוויזה אלקטרונית להודו. עד אז אפשר להגיש בקשה באתר הממשלתי הרשמי.',
};

const PRODUCTS: Catalog = {
  'eVisa · single entry': 'ויזה אלקטרונית · כניסה אחת',
  'eVisa · single entry, urgent track (Express)': 'ויזה אלקטרונית · כניסה אחת, מסלול דחוף (Express)',
  'Tourist ETA · 30 days, double entry': 'אישור ETA לתיירים · 30 ימים, שתי כניסות',
  'E-visa · single entry, up to 90 days': 'ויזה אלקטרונית · כניסה אחת, עד 90 ימים',
  'E-visa · multiple entry, up to 90 days': 'ויזה אלקטרונית · כניסות מרובות, עד 90 ימים',
};

/** The answers of `independentFaqs`; only the document's name differs between countries. */
const HEBREW_DOCUMENTS: Catalog = {
  'the eVisa': 'את הוויזה האלקטרונית',
  'the e-visa': 'את הוויזה האלקטרונית',
  'the ETA': 'את אישור ה-ETA',
};
function faqs(): Catalog {
  const out: Catalog = {
    'Is there a visa fee?': 'האם יש אגרת ויזה?',
    'For Israeli passports there is currently no fee for a 30-day tourist ETA (since 25 May 2026). You pay only our service fee, shown as a separate line.':
      'נכון להיום אין אגרה על אישור ETA לתיירים ל-30 ימים לבעלי דרכון ישראלי (מאז 25 במאי 2026). אתם משלמים רק את דמי השירות שלנו, שמופיעים בשורה נפרדת.',
  };
  for (const [document, hebrew] of Object.entries(HEBREW_DOCUMENTS)) {
    const [official, refused, data] = independentFaqs(document);
    out[official!.q.en] = 'האם זה האתר הממשלתי הרשמי?';
    out[official!.a.en] =
      `לא. אנחנו חברה פרטית ואין לנו קשר לשום ממשלה. אנחנו בודקים את הפרטים ומגישים את הבקשה עבורכם. אנחנו לא מנפיקים ${hebrew} בעצמנו.`;
    out[refused!.q.en] = 'מה קורה אם הבקשה נדחית?';
    out[refused!.a.en] = 'אנחנו מוסרים לכם את הסיבה שנמסרה לנו ומה אפשר לעשות הלאה. מדיניות ההחזרים מסבירה אילו תשלומים מוחזרים.';
    out[data!.q.en] = 'מה אתם עושים עם פרטי הדרכון שלי?';
    out[data!.a.en] =
      'אנחנו משתמשים בהם רק כדי לבדוק ולהגיש את הבקשה. בעמוד הפרטיות מוסבר כמה זמן אנחנו שומרים אותם ואיך לבקש עותק או מחיקה.';
  }
  return out;
}

const INFO_REQUESTS: Catalog = {
  'Passport page unreadable': 'עמוד הדרכון לא קריא',
  'We could not read the passport photo page you uploaded. Please upload a new photo or scan: the whole page, flat, in focus, with no glare and both lines of letters at the bottom visible.':
    'לא הצלחנו לקרוא את עמוד התמונה בדרכון שהעליתם. העלו צילום או סריקה חדשים: העמוד כולו, ישר, בפוקוס, בלי בוהק, כששתי שורות האותיות בתחתית נראות.',
  'Details do not match the passport': 'הפרטים לא תואמים לדרכון',
  'One or more details you typed do not match the passport page you uploaded. Please open the application, check the marked fields against the passport and correct them.':
    'פרט אחד או יותר שהקלדתם לא תואם לעמוד הדרכון שהעליתם. פתחו את הבקשה, השוו את השדות המסומנים לדרכון ותקנו אותם.',
  'Passport expires too soon': 'תוקף הדרכון קצר מדי',
  'The passport on this application does not stay valid long enough for this trip. Please renew it and then update the passport number, dates and photo page.':
    'הדרכון שבבקשה לא בתוקף לזמן מספיק עבור הנסיעה הזאת. חדשו אותו, ואז עדכנו את מספר הדרכון, התאריכים ועמוד התמונה.',
  'An answer is missing': 'חסרה תשובה',
  'We need one more detail before we can file. Please open the application and fill in the marked field.':
    'חסר לנו עוד פרט אחד לפני שנוכל להגיש. פתחו את הבקשה ומלאו את השדה המסומן.',
  'Photo not acceptable': 'התמונה לא מתאימה',
  'The face photo cannot be used for the application. Upload a recent colour photo: facing the camera, plain white background, no hat or glasses, nobody else in the picture.':
    'אי אפשר להשתמש בתמונת הפנים בבקשה. העלו תמונה עדכנית בצבע: פנים למצלמה, רקע לבן חלק, בלי כובע או משקפיים ובלי אנשים נוספים בתמונה.',
};

const FIELDS: Catalog = {
  // Shared fields
  'Given names': 'שמות פרטיים',
  'Exactly as printed in the passport.': 'בדיוק כפי שמודפס בדרכון, באותיות אנגליות.',
  Surname: 'שם משפחה',
  'Date of birth': 'תאריך לידה',
  Sex: 'מין',
  'As printed in the passport.': 'כפי שמודפס בדרכון.',
  Female: 'נקבה',
  Male: 'זכר',
  Nationality: 'אזרחות',
  'The nationality of the passport you will travel on.': 'האזרחות שלפי הדרכון שאיתו נוסעים.',
  'Passport type': 'סוג הדרכון',
  'We can file for ordinary passports only, not diplomatic, service or official ones.':
    'אנחנו יכולים להגיש בקשות רק לדרכונים רגילים, ולא לדרכון דיפלומטי, דרכון שירות או דרכון רשמי.',
  'Ordinary passport': 'דרכון רגיל',
  'Passport number': 'מספר הדרכון',
  'Top right corner of the photo page.': 'בפינה הימנית העליונה של עמוד התמונה.',
  'Passport issue date': 'תאריך הנפקת הדרכון',
  'Passport expiry date': 'תאריך פקיעת הדרכון',
  'Passport issuing authority': 'הרשות שהנפיקה את הדרכון',
  'The "Authority" or "Place of issue" line on the photo page.': 'השורה "Authority" או "Place of issue" בעמוד התמונה, באותיות אנגליות.',
  Email: 'אימייל',
  'We send updates about this order here. One address for the whole order.': 'לכאן נשלח עדכונים על ההזמנה. כתובת אחת לכל ההזמנה.',
  'Mobile number': 'מספר טלפון נייד',
  'With the country code, for example +972. For a child, use a parent’s number.': 'כולל קידומת המדינה, לדוגמה ‎+972. עבור ילדים, מלאו מספר של הורה.',
  'Home address: street and house number': 'כתובת מגורים: רחוב ומספר בית',
  'In English letters.': 'באותיות אנגליות.',
  'In English letters. Add the apartment here if you have one.': 'באותיות אנגליות. אם יש מספר דירה, הוסיפו אותו כאן.',
  City: 'עיר',
  'District or state': 'מחוז',
  'The district, region or state you live in.': 'המחוז או האזור שבו אתם גרים, באותיות אנגליות.',
  'Country you live in': 'מדינת המגורים',
  'Home address': 'כתובת מגורים',
  'Your full home address on one line, in English letters.': 'כתובת המגורים המלאה בשורה אחת, באותיות אנגליות.',
  // Fields used by more than one country
  'Place of birth': 'מקום הלידה',
  'City or town, as printed in the passport.': 'עיר או יישוב, כפי שמודפס בדרכון, באותיות אנגליות.',
  Occupation: 'עיסוק',
  'Purpose of the trip': 'מטרת הנסיעה',
  Tourism: 'תיירות',
  'Arrival date': 'תאריך ההגעה',
  'Departure date': 'תאריך היציאה',
  // Morocco
  'Country that issued the passport': 'המדינה שהנפיקה את הדרכון',
  // Sri Lanka
  Title: 'תואר',
  Mr: 'מר (Mr)',
  Mrs: 'גברת, נשואה (Mrs)',
  Ms: 'גברת (Ms)',
  Miss: 'גברת, לא נשואה (Miss)',
  Dr: 'דוקטור (Dr)',
  'Master (a boy)': 'ילד (Master)',
  'Country of birth': 'ארץ הלידה',
  'Country you will be in during the 14 days before you arrive': 'המדינה שבה תהיו ב-14 הימים שלפני ההגעה',
  'Usually the country you live in.': 'בדרך כלל המדינה שבה אתם גרים.',
  'We use it to check the stay is 30 days or less.': 'לפי התאריך אנחנו בודקים שהשהייה היא עד 30 ימים.',
  'Purpose of visit': 'מטרת הביקור',
  'Sightseeing or holiday': 'טיול או חופשה',
  'Visiting friends and relatives': 'ביקור חברים וקרובי משפחה',
  'Where you will stay in Sri Lanka': 'מקום השהייה בסרי לנקה',
  'Hotel name, street and city.': 'שם המלון, הרחוב והעיר, באותיות אנגליות.',
  'Does this traveler hold a valid Sri Lankan residence visa?': 'האם יש לנוסע הזה אשרת תושב בתוקף לסרי לנקה?',
  'We cannot file an ETA online for someone who holds a residence visa.': 'אי אפשר להגיש בקשת ETA מקוונת עבור מי שיש לו אשרת תושב.',
  'Is this traveler already in Sri Lanka?': 'האם הנוסע הזה כבר נמצא בסרי לנקה?',
  'We cannot file an ETA online for someone who is already in Sri Lanka.': 'אי אפשר להגיש בקשת ETA מקוונת עבור מי שכבר נמצא בסרי לנקה.',
  'Does this traveler hold a multiple-entry visa to Sri Lanka?': 'האם יש לנוסע הזה ויזה לכניסות מרובות לסרי לנקה?',
  'We cannot file an ETA online for someone who holds a multiple-entry visa.': 'אי אפשר להגיש בקשת ETA מקוונת עבור מי שיש לו ויזה לכניסות מרובות.',
  'Is this traveler vaccinated against COVID-19?': 'האם הנוסע הזה מחוסן נגד קורונה (COVID-19)?',
  'We pass on your answer as you give it.': 'אנחנו מעבירים את התשובה כפי שמסרתם אותה.',
  // Vietnam
  Religion: 'דת',
  'Write "None" if you have none.': 'באותיות אנגליות. אם אין, כתבו "None".',
  'Emergency contact: full name': 'איש קשר לשעת חירום: שם מלא',
  'Someone who is not traveling with you.': 'מישהו שלא נוסע איתכם. באותיות אנגליות.',
  'Emergency contact: address': 'איש קשר לשעת חירום: כתובת',
  'Emergency contact: phone': 'איש קשר לשעת חירום: טלפון',
  'Emergency contact: relationship to you': 'איש קשר לשעת חירום: הקשר אליכם',
  'For example: parent, sibling, friend.': 'באנגלית, לדוגמה: parent (הורה), sibling (אח או אחות), friend (חבר או חברה).',
  'Date you will enter Vietnam': 'תאריך הכניסה לווייטנאם',
  'The e-visa starts on this date.': 'הוויזה האלקטרונית מתחילה בתאריך הזה.',
  'Date you will leave Vietnam': 'תאריך היציאה מווייטנאם',
  'The e-visa can cover 90 days at most, counting the day you enter.': 'הוויזה האלקטרונית מכסה 90 ימים לכל היותר, כולל יום הכניסה.',
  'Where you will enter Vietnam': 'נקודת הכניסה לווייטנאם',
  'Where you will leave Vietnam': 'נקודת היציאה מווייטנאם',
  'Tan Son Nhat International Airport': 'נמל התעופה טאן סון נהאט, הו צ׳י מין סיטי (Tan Son Nhat)',
  'Noi Bai International Airport': 'נמל התעופה נוי באי, האנוי (Noi Bai)',
  'Da Nang International Airport': 'נמל התעופה דא נאנג (Da Nang)',
  'Phu Quoc International Airport': 'נמל התעופה פו קוק (Phu Quoc)',
  'Moc Bai Landport': 'מעבר היבשה מוק באי (Moc Bai)',
  'Hai Phong Seaport': 'נמל הים האי פונג (Hai Phong)',
  'Where you will stay in Vietnam': 'מקום השהייה בווייטנאם',
  'Hotel name, street and ward.': 'שם המלון, הרחוב והרובע (ward), באותיות אנגליות.',
  'Province or city of that address': 'המחוז או העיר של הכתובת הזאת',
  'Ha Noi': 'האנוי (Ha Noi)',
  'Ho Chi Minh City': 'הו צ׳י מין סיטי (Ho Chi Minh City)',
  'Da Nang': 'דא נאנג (Da Nang)',
  'Khanh Hoa': 'קהאן הואה (Khanh Hoa)',
  'Kien Giang': 'קיאן זיאנג (Kien Giang)',
  'Quang Ninh': 'קואנג נין (Quang Ninh)',
  'Lam Dong': 'לאם דונג (Lam Dong)',
  'Money you plan to spend on the trip, in US dollars': 'הסכום שמתוכנן להוצאה בנסיעה, בדולרים',
  'A rough whole number for one person. We put the same figure on each traveler\u2019s form.':
    'מספר שלם משוער לאדם אחד. אנחנו רושמים את אותו הסכום בטופס של כל נוסע.',
};

const DOCUMENTS: Catalog = {
  'Face photo': 'תמונת פנים',
  'A colour photo taken in the last 6 months, on a plain white background. You can take it with your phone.':
    'תמונה בצבע מ-6 החודשים האחרונים, על רקע לבן חלק. אפשר לצלם בטלפון.',
  'Recent, facing the camera, white background, no hat and no glasses. You can take it with your phone.':
    'תמונה עדכנית, פנים למצלמה, רקע לבן, בלי כובע ובלי משקפיים. אפשר לצלם בטלפון.',
  'Passport photo page': 'עמוד התמונה בדרכון',
  'A photo or scan of the whole photo page.': 'צילום או סריקה של עמוד התמונה כולו.',
  'We use it only to check your details before filing.': 'אנחנו משתמשים בו רק כדי לבדוק את הפרטים לפני ההגשה.',
  'A photo of the whole photo page, sharp and flat.': 'צילום של עמוד התמונה כולו, חד וישר.',
};

/** Our six statements, for one country. `hebrew` is the government in a sentence, e.g. "ממשלת מרוקו". */
type ServiceKey = (typeof SERVICE_DECLARATION_KEYS)[number];
const serviceV1 = (hebrew: string): Record<ServiceKey, string> => ({
  detailsTrue: 'הפרטים והמסמכים שמסרתי עבור כל הנוסעים בהזמנה הזאת נכונים, מלאים ותואמים לדרכונים שלהם.',
  authorisedByTravelers:
    'קיבלתי הרשאה למסור את הפרטים ולהגיש בקשה בשמם מכל המבוגרים בהזמנה הזאת, ומהורה או אפוטרופוס חוקי של כל ילד או ילדה בהזמנה.',
  submitToGovernment: `ניתנת לכם הרשאתי להגיש את הפרטים והמסמכים האלה אל ${hebrew} בפורטל הרשמי, בשם כל הנוסעים בהזמנה הזאת.`,
  privateService: `ידוע לי שאתם חברה פרטית ולא אתר ממשלתי, שאינכם מנפיקים ויזות, ושרק ${hebrew} מחליטה אם לאשר את הבקשה. האגרה הממשלתית ודמי השירות שלכם הם חיובים נפרדים.`,
  agencyMailbox: `ידוע לי שכתובת האימייל ליצירת קשר בבקשה אל ${hebrew} היא כתובת שאתם מנהלים עבור ההזמנה הזאת ולא הכתובת שלי, כדי שתוכלו לקבל את הקישורים, הקודים וההודעות של הממשלה ולהעביר אליי את התוצאה.`,
  dataHandling:
    'קראתי את הודעת הפרטיות. ניתנת הסכמתי לכך שתשמרו את פרטי הדרכון, התמונות והתשובות שבהזמנה הזאת כדי לבדוק ולהגיש את הבקשה, ותמחקו אותם אחרי תקופת השמירה שמופיעה באותה הודעה.',
});
const serviceV2 = (hebrew: string): Partial<Record<ServiceKey, string>> => ({
  submitToGovernment: `ניתנת לכם הרשאתי להגיש בקשה אל ${hebrew} בפורטל הרשמי בשם כל הנוסעים בהזמנה הזאת: למסור את הפרטים והמסמכים האלה, לקבל את תנאי הפורטל, להצהיר עבור כל נוסע את ההצהרות שהפורטל מבקש, בדיוק כפי שאישרתי אותן בעמוד הזה, ולהגיש את הבקשה.`,
  agencyMailbox: `ידוע לי שכתובת האימייל ליצירת קשר בבקשה אל ${hebrew} היא כתובת שאתם מנהלים עבור ההזמנה הזאת ולא הכתובת שלי. ניתנת לכם הרשאתי לקרוא את האימיילים של הממשלה בתיבה הזאת, גם באופן אוטומטי, להשתמש בקישורים ובקודים החד-פעמיים שבהם כדי לאשר את כתובת האימייל ולהמשיך את הבקשה בשם כל הנוסעים בהזמנה הזאת, ולהעביר אליי את התוצאה.`,
});

function serviceStatements(): Catalog {
  const out: Catalog = {};
  for (const [government, hebrew] of [
    ['the government of Morocco', 'ממשלת מרוקו'],
    ['the government of Sri Lanka', 'ממשלת סרי לנקה'],
    ['the government of Vietnam', 'ממשלת וייטנאם'],
  ] as const) {
    const v1 = serviceV1(hebrew);
    const v2 = serviceV2(hebrew);
    for (const d of serviceDeclarationsV1(government)) out[d.text.en] = v1[d.key as ServiceKey];
    for (const d of serviceDeclarations(government)) if (d.version === 2) out[d.text.en] = v2[d.key as ServiceKey]!;
  }
  return out;
}

/** Statements on the governments' own forms. A faithful translation: nothing softened, nothing added. */
const GOVERNMENT_STATEMENTS: Catalog = {
  // Morocco
  'Any refused request is non-refundable': 'אין החזר כספי על בקשה שנדחתה',
  'I am traveling for tourism purposes': 'מטרת הנסיעה שלי היא תיירות',
  'I certify the accuracy of the information provided; in case of error my request will be refused':
    'הריני לאשר את נכונות המידע שמסרתי; במקרה של טעות הבקשה שלי תידחה',
  'I have a valid passport when leaving Morocco': 'יש לי דרכון שיהיה בתוקף בעת היציאה ממרוקו',
  'I have hotel reservation or an invitation': 'יש לי הזמנת מלון או מכתב הזמנה',
  'I have return ticket': 'יש לי כרטיס חזור',
  'I have sufficient financial means (70 EUR per day minimum)': 'יש לי אמצעים כספיים מספיקים (לפחות 70 אירו ליום)',
  // Sri Lanka
  'I would like to confirm the above information is correct.': 'ברצוני לאשר שהמידע שלמעלה נכון.',
  // Vietnam
  'All information is true, complete and in English (dishonest information = refusal).': 'כל המידע נכון, מלא ובאנגלית (מידע לא אמיתי = סירוב).',
  'I am currently outside Viet Nam.': 'נכון לעכשיו אני מחוץ לווייטנאם.',
  'I will enter and exit only through the designated international border gates.': 'אכנס ואצא רק דרך מעברי הגבול הבינלאומיים שנקבעו לכך.',
  'I am not in Article 8 clauses 1-4 (official delegations, diplomatic missions and their staff/visitors).':
    'סעיף 8, סעיפים קטנים 1-4, לא חל עליי (משלחות רשמיות, נציגויות דיפלומטיות והעובדים או האורחים שלהן).',
  'I will comply with Vietnamese law upon entry.': 'אציית לחוק הווייטנאמי עם הכניסה למדינה.',
  'I have read the instructions carefully.': 'קראתי את ההוראות בעיון.',
  'The Vietnamese form includes a commitment to declare temporary residence in Viet Nam, which we tick for each traveler. We have not yet recorded its exact words. By accepting, I commit to declare my temporary residence in Viet Nam as Vietnamese law requires.':
    'הטופס הווייטנאמי כולל התחייבות להצהיר על מגורים זמניים בווייטנאם, ואנחנו מסמנים אותה עבור כל נוסע. עדיין לא תיעדנו את הנוסח המדויק שלה. באישור הזה ניתנת התחייבותי להצהיר על המגורים הזמניים שלי בווייטנאם כפי שהחוק הווייטנאמי דורש.',
};

const CATALOG: ReadonlyMap<string, string> = new Map(
  Object.entries({
    ...COUNTRIES,
    ...PHOTO_BACKGROUNDS,
    ...SUMMARIES,
    ...PRODUCTS,
    ...faqs(),
    ...INFO_REQUESTS,
    ...FIELDS,
    ...DOCUMENTS,
    ...serviceStatements(),
    ...GOVERNMENT_STATEMENTS,
  }),
);

/** The Hebrew of an English config text, or undefined when the catalog has none. */
export function hebrewFor(en: string): string | undefined {
  return CATALOG.get(en);
}
