/**
 * The Hebrew emails: the same blocks as the English builders in ./render, in the same order (a test compares them).
 * Wording drafts, like the English: when you change one language, change the other.
 */
import { formatMinor, ltr, type EmailBuilders } from './blocks';

export const PRIVATE_SERVICE_LINE_HE = 'הוא שירות פרטי, לא אתר ממשלתי. אנחנו לא מנפיקים ויזות: ממשלת היעד מחליטה בכל בקשה.';

const MONTHS_HE = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
/** "2026-12-03" -> "3 בדצמבר 2026". */
export function formatDateHe(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return `${d} ב${MONTHS_HE[m - 1]} ${y}`;
}

/** A name after a one-letter prefix: "למרוקו", "לווייטנאם" (a first vav is doubled), "ל-Morocco". */
export function withPrefix(prefix: string, name: string): string {
  if (/^[^\u05d0-\u05ea]/.test(name)) return `${prefix}-${name}`;
  return /^ו(?!ו)/.test(name) ? `${prefix}ו${name}` : `${prefix}${name}`;
}

const count = (n: number, one: string, many: string) => (n === 1 ? one : `${n} ${many}`);
const money = (amountMinor: number, currency: string) => ltr(formatMinor(amountMinor, currency));

export const buildersHe: EmailBuilders = {
  payment_received(p, brand) {
    const gov = p.governmentFeeLines.reduce((s, l) => s + l.amountMinor, 0);
    const svc = p.serviceFeeLines.reduce((s, l) => s + l.amountMinor, 0);
    const order = ltr(p.orderPublicNo);
    return {
      subject: `התקבל התשלום על הזמנה ${order}`,
      heading: 'קיבלנו את התשלום',
      blocks: [
        { type: 'p', text: `תודה. קיבלנו את התשלום על הזמנה ${order} (${p.destinationName}) ב-${formatDateHe(p.paidOn)}.` },
        {
          type: 'fees',
          title: 'אגרה ממשלתית',
          rows: p.governmentFeeLines.map((l) => ({
            label: `נוסע ${l.travelerNo}`,
            amount: money(l.amountMinor, 'ILS'),
            ...(l.original
              ? { sub: `האגרה הרשמית ${money(l.original.amountMinor, l.original.currency)}, הומרה לפי שער ${l.original.fxRate} ב-${formatDateHe(l.original.fxDate)}` }
              : {}),
          })),
          totalLabel: 'סך הכול אגרה ממשלתית',
          total: money(gov, 'ILS'),
        },
        {
          type: 'fees',
          title: 'דמי שירות',
          rows: p.serviceFeeLines.map((l) => ({ label: `נוסע ${l.travelerNo}`, amount: money(l.amountMinor, 'ILS') })),
          totalLabel: 'סך הכול דמי שירות',
          total: money(svc, 'ILS'),
        },
        { type: 'total', label: 'סך הכול שולם', amount: money(gov + svc, 'ILS') },
        { type: 'p', text: `האגרה הממשלתית היא הסכום שממשלת ${p.destinationName} גובה. דמי השירות הם הסכום ש-${ltr(brand.name)} גובה על בדיקת הבקשה והגשתה.` },
        { type: 'p', text: 'מה קורה עכשיו:' },
        {
          type: 'list',
          ordered: true,
          items: [
            'אנחנו בודקים את הפרטים והמסמכים שמסרתם לנו. אם משהו חסר או לא ברור, נשלח לכם באימייל קישור לתיקון.',
            `אחד מהנציגים שלנו מגיש את הבקשה עבורכם ידנית${p.fileByDate ? `. אנחנו שואפים להגיש עד ${formatDateHe(p.fileByDate)}` : ''}.`,
            'נשלח לכם אימייל כשהבקשה הוגשה, ושוב כשיש החלטה.',
          ],
        },
        { type: 'link', label: 'לצפייה בהזמנה', url: p.orderUrl },
      ],
    };
  },

  action_needed(p) {
    const order = ltr(p.orderPublicNo);
    return {
      subject: `נדרשת פעולה בהזמנה ${order}`,
      heading: 'אנחנו צריכים מכם משהו',
      blocks: [
        { type: 'p', text: `לפני שנוכל להגיש את הבקשה שלכם ${withPrefix('ל', p.destinationName)} (הזמנה ${order}), צריך לתקן או להחליף את אלה:` },
        { type: 'list', items: p.items.map((i) => (i.travelerNo ? `נוסע ${i.travelerNo}: ${i.fieldLabel}` : i.fieldLabel)) },
        {
          type: 'p',
          text: `${p.respondByDate ? `עשו זאת עד ${formatDateHe(p.respondByDate)} כדי שנוכל להגיש בזמן. ` : ''}לצורך אבטחה, הפרטים עצמם לא מופיעים באימייל הזה. היכנסו לחשבון כדי לראות ולתקן אותם.`,
        },
        { type: 'link', label: 'לתיקון עכשיו', url: p.fixUrl },
      ],
    };
  },

  filed(p) {
    const order = ltr(p.orderPublicNo);
    const refs = p.governmentReferences;
    return {
      subject: `הבקשה שלכם הוגשה (הזמנה ${order})`,
      heading: 'הבקשה שלכם הוגשה',
      blocks: [
        {
          type: 'p',
          text: `הגשנו את הבקשה שלכם ${withPrefix('ל', p.destinationName)} עבור ${count(p.travelerCount, 'נוסע אחד', 'נוסעים')} ב-${formatDateHe(p.filedOn)} (הזמנה ${order}).`,
        },
        ...(refs.length
          ? [
              { type: 'p' as const, text: `${refs.length === 1 ? 'מספר הבקשה' : 'מספרי הבקשות'}:` },
              { type: 'list' as const, items: refs.map((r) => ltr(r.reference)) },
            ]
          : []),
        { type: 'p', text: 'הבקשה נמצאת עכשיו בבדיקה. אנחנו לא יכולים לזרז את ההחלטה או להשפיע עליה. נשלח לכם אימייל ברגע שתהיה החלטה.' },
        { type: 'link', label: 'לצפייה בהזמנה', url: p.orderUrl },
      ],
    };
  },

  decision_ready(p) {
    const order = ltr(p.orderPublicNo);
    return {
      subject: `יש החלטה בהזמנה ${order}`,
      heading: 'יש החלטה',
      blocks: [
        { type: 'p', text: `יש החלטה בבקשה שלכם ${withPrefix('ל', p.destinationName)} (הזמנה ${order}).` },
        { type: 'p', text: 'לצורך אבטחה אנחנו לא שולחים באימייל את ההחלטה או מסמכים. היכנסו לחשבון כדי לראות אותה ולהוריד את הקובץ.' },
        { type: 'link', label: 'כניסה לצפייה', url: p.signInUrl },
      ],
    };
  },

  sign_in_code(p, brand) {
    return {
      subject: `קוד הכניסה שלכם אל ${ltr(brand.name)}`,
      heading: 'קוד הכניסה שלכם',
      blocks: [
        { type: 'code', label: 'הקלידו את הקוד הזה כדי להיכנס', code: p.code },
        { type: 'p', text: `הקוד פועל פעם אחת ופג תוקפו בעוד ${count(p.expiresInMinutes, 'דקה אחת', 'דקות')}. אף פעם לא נבקש אותו מכם בטלפון או בצ׳אט.` },
        { type: 'p', text: 'אם לא ביקשתם להיכנס, אפשר להתעלם מהאימייל הזה.' },
      ],
    };
  },

  resume_link(p) {
    const to = p.destinationName ? ` ${withPrefix('ל', p.destinationName)}` : '';
    return {
      subject: `להמשך הבקשה שלכם${to}`,
      heading: 'ממשיכים מאיפה שעצרתם',
      blocks: [
        { type: 'p', text: `שמרנו את הבקשה שלכם${to}. אפשר להמשיך מכל מכשיר.` },
        { type: 'link', label: 'להמשך הבקשה', url: p.resumeUrl },
        {
          type: 'p',
          text: `${p.expiresInHours ? `תוקף הקישור פג בעוד ${count(p.expiresInHours, 'שעה אחת', 'שעות')}. ` : ''}שום דבר לא מוגש ושום תשלום לא נגבה עד שאתם בודקים ומשלמים. אם לא התחלתם בקשה, אפשר להתעלם מהאימייל הזה.`,
        },
      ],
    };
  },
};
