/**
 * Static guard for targets: a SECOND, BEST-EFFORT net. The hard rules are structural and live in the
 * target schema (`target-schema.ts`) and in `checkTargetAgainstConfig` (`target-check.ts`).
 *
 * A word list can never be complete: a portal can name its submit button anything, in any language.
 * This guard reads every string inside every automated step (selectors, labels, names, reasons, API names
 * and paths), normalises it, and refuses anything that looks like a CAPTCHA, a one-time code or emailed
 * link, a card field, a declaration or terms box, a payment control, the final submit or the review page,
 * in English, French or Vietnamese; text in any other script is refused as unreadable. It errs towards
 * refusing: a refused control is done by hand, which is always permitted. Passing it proves nothing on
 * its own: any live target also needs a person's review before use.
 */
import { isAutomatedStep, type Target } from './target-schema';

export type ForbiddenCategory =
  | 'captcha'
  | 'oneTimeCode'
  | 'card'
  | 'declaration'
  | 'payment'
  | 'finalSubmit'
  | 'review'
  /** A position-based or engine-specific selector (`:last-child`, `:nth-of-type`, `xpath=`, `text=`). */
  | 'positional'
  /** Letters the guard cannot read (a script other than Latin), so it cannot tell what the control is. */
  | 'unreadable';

export interface ForbiddenFinding {
  stepKey: string;
  /** Where in the step the text sits, for example `fields.2.selector`. */
  path: string;
  text: string;
  category: ForbiddenCategory;
}

/** Letters NFKD does not decompose. */
const FOLD: Record<string, string> = { đ: 'd', Đ: 'D', ð: 'd', Ð: 'D', ł: 'l', Ł: 'L', ø: 'o', Ø: 'O', ß: 'ss', æ: 'ae', Æ: 'AE', œ: 'oe', Œ: 'OE', ı: 'i' };

/** Undoes CSS escapes (`\73 ubmit`, `\s`) so an escaped word is read as the word. */
export function decodeCssEscapes(text: string): string {
  return text
    .replace(/\\([0-9a-fA-F]{1,6})[ \t\n]?/g, (_, hex: string) => {
      const cp = Number.parseInt(hex, 16);
      return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : '';
    })
    .replace(/\\(.)/g, '$1');
}

/**
 * Text as the guard compares it: CSS escapes decoded, Unicode NFKD, accents stripped, a few letters folded
 * (đ → d), camelCase split. Returns the words (lower case) and the same text with every separator removed.
 */
export function normalise(text: string): { words: string[]; flat: string; foreign: boolean } {
  const plain = decodeCssEscapes(text)
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .replace(/[đĐðÐłŁøØßæÆœŒı]/g, (c) => FOLD[c] ?? c)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .toLowerCase();
  const foreign = /[^\x00-\x7f]/.test(plain.replace(/[^\p{L}]/gu, ''));
  const words = plain.split(/[^a-z0-9]+/).filter(Boolean);
  return { words, flat: words.join(''), foreign };
}

/** Lower-case words of a selector or label (after `normalise`). */
export function tokens(text: string): string[] {
  return normalise(text).words;
}

/**
 * Stems matched anywhere in the flattened text (separators removed), so `#btnSubmit`, `formsubmit`,
 * `j'accepte`, `Tôi xin cam đoan` and `#maXacNhan` are all caught. Order matters: the first hit wins.
 */
const SUBSTRING_STEMS: ReadonlyArray<readonly [ForbiddenCategory, readonly string[]]> = [
  ['captcha', ['captcha', 'recaptcha', 'hcaptcha', 'turnstile', 'challeng', 'notarobot', 'imnotarobot', 'robot', 'mabaomat', 'maxacthuc']],
  ['oneTimeCode', ['onetime', 'otp', 'passcode', 'verif', 'smscode', 'emailcode', 'securitycode', 'magiclink', 'emaillink', 'activat', 'xacnhan', 'xacminh', 'codeconfirm', 'codedeconfirm', 'codeverif']],
  ['card', ['creditcard', 'debitcard', 'cardnumber', 'cardholder', 'ccnum', 'ccnumber', 'ccexp', 'cccsc', 'cccvc', 'cccvv', 'securitynumber', 'carte', 'cartebancaire', 'cryptogram', 'thetindung']],
  ['declaration', [
    'declar', 'terms', 'condition', 'agree', 'accept', 'consent', 'certif', 'attest', 'swear', 'sworn', 'affirm',
    'acknowledg', 'honneur', 'honor', 'honour', 'cgu', 'cgv', 'engage', 'jeconfirme', 'iconfirm',
    'camdoan', 'loikhai', 'dongy', 'dieukhoan', 'chapnhan', 'tuyenbo', 'confirm',
  ]],
  ['payment', ['payment', 'paiement', 'payer', 'paynow', 'checkout', 'billing', 'purchase', 'thanhtoan', 'reglement', 'invoice', 'facture']],
  ['finalSubmit', ['submi', 'envoy', 'valide', 'validat', 'finish', 'finali', 'complet', 'terminer', 'soumettre', 'nopho', 'guiho', 'hoantat']],
  ['review', ['review', 'preview', 'recap', 'verifier', 'apercu', 'kiemtra', 'xemlai']],
];

/** Stems matched only as the start of a whole word: short ones that would otherwise hit ordinary words. */
const WORD_STEMS: ReadonlyArray<readonly [ForbiddenCategory, readonly string[]]> = [
  ['captcha', ['capt', 'chl', 'cf']],
  ['oneTimeCode', ['code', 'pin', 'token', 'totp', 'mfa', '2fa', '3ds', 'sms', 'ma']],
  ['card', ['card', 'cvv', 'cvc', 'csc', 'cc', 'iban', 'pan', 'expiry', 'exp', 'expiration']],
  ['declaration', ['tos', 'oath', 'pledge', 'iagree']],
  ['payment', ['pay', 'buy', 'fee', 'fees']],
  ['finalSubmit', ['send', 'gui']],
];
/** Exact words for the WORD_STEMS that would otherwise start ordinary words ("map", "goal", "filename"). */
const EXACT_ONLY = new Set(['capt', 'ma', 'cf', 'chl', 'gui', 'exp', 'pan', 'pin', 'sms', 'fee', 'fees', 'cc', 'csc', 'code', 'token', 'tos']);

/** Words that, right before `code`, make it an ordinary data field (postal code, phone country code). */
const CODE_IS_DATA = new Set(['post', 'postal', 'zip', 'country', 'area', 'dial', 'dialling', 'dialing', 'iso', 'airport', 'port', 'province']);
/** Words that make `expiry`/`exp` a passport or document date, not a card date. */
const DOCUMENT_CONTEXT = new Set(['passport', 'pp', 'document', 'doc', 'visa', 'permit', 'residence', 'id']);

const POSITIONAL = /:(?:nth-|last-|first-|only-)|:has\(|:contains\(|:eq\(|:(?:first|last)\b|\blast\(\)|\bposition\(\)|^\s*(?:xpath|text|css|id|role|data-testid|nth|internal:[a-z]+)\s*=|>>|\/\/|\[\s*\d+\s*\]|[*^$~|]=/i;

/** Words of the strict schema's own key names; they say nothing about the portal. */
const SCHEMA_KEYS = new Set([
  'key', 'kind', 'configStep', 'appliesTo', 'ready', 'fields', 'constants', 'files', 'advance', 'next', 'error', 'api',
  'control', 'selector', 'confirmSelector', 'confirmApi', 'override', 'transform', 'map', 'page', 'name', 'order',
  'value', 'byProduct', 'byTravelerCount', 'one', 'many', 'reason', 'documentKind', 'method', 'path',
]);

/** "confirmEmail" / "re-enter email" boxes ask for the same address again; they confirm nothing. */
const REENTER = /confirm(?:ation)?(?:your)?(?:e?mail|address|adresse|courriel|password|motdepasse)/g;
/** "ID card" is an identity document, not a bank card. */
const ID_CARD = /(?:^|[^a-z])(?:id|identity|national ?id|resident) ?card/g;

/** The category a text falls in, or null when it looks harmless. Best effort: see the file comment. */
export function forbiddenCategory(text: string): ForbiddenCategory | null {
  if (POSITIONAL.test(text) || POSITIONAL.test(decodeCssEscapes(text))) return 'positional';
  const n = normalise(text);
  if (n.foreign) return 'unreadable';
  const spaced = n.words.join(' ');
  const flat = spaced.replace(ID_CARD, ' ').replace(/ /g, '').replace(REENTER, '').replace(/autocomplete/g, '');
  for (const [category, stems] of SUBSTRING_STEMS) if (stems.some((stem) => flat.includes(stem))) return category;

  const words = n.words;
  const cardWordIsId = (i: number) => words[i] === 'card' && ['id', 'identity', 'resident'].includes(words[i - 1] ?? '');
  for (const [category, stems] of WORD_STEMS)
    for (const [i, w] of words.entries())
      for (const stem of stems) {
        const hit = EXACT_ONLY.has(stem) ? w === stem : w.startsWith(stem);
        if (!hit) continue;
        if (stem === 'code' && CODE_IS_DATA.has(words[i - 1] ?? '')) continue;
        if (stem === 'card' && cardWordIsId(i)) continue;
        if ((stem === 'expiry' || stem === 'exp' || stem === 'expiration') && words.some((x) => DOCUMENT_CONTEXT.has(x))) continue;
        if (stem === 'pay' && w === 'pays') continue; // French "pays": country
        if (stem === 'ma' && !words.some((x) => ['xac', 'bao', 'otp', 'code', 'pin'].includes(x))) continue; // Vietnamese "mã" (code) only with its noun
        return category;
      }
  return null;
}

/** Enumerated values that are part of the schema itself, not text about the portal. */
const SKIP_KEYS = new Set(['kind', 'appliesTo', 'control', 'method', 'transform', 'documentKind']);

function walk(value: unknown, path: string, visit: (text: string, path: string) => void): void {
  if (typeof value === 'string') visit(value, path);
  else if (Array.isArray(value)) value.forEach((v, i) => walk(v, path ? `${path}.${i}` : String(i), visit));
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) {
      if (SKIP_KEYS.has(k)) continue;
      const here = path ? `${path}.${k}` : k;
      // Key names of the strict schema are ours; record keys (product codes, map keys) are read.
      if (!SCHEMA_KEYS.has(k)) visit(k, `${here} (name)`);
      walk(v, here, visit);
    }
}

/** Every forbidden reference in the automated steps (and the API allow-list) of a target. Empty = clean. */
export function findForbiddenAutomation(target: Pick<Target, 'steps'> & { allowedApiPaths?: readonly string[] }): ForbiddenFinding[] {
  const out: ForbiddenFinding[] = [];
  for (const step of target.steps) {
    if (!isAutomatedStep(step)) continue;
    walk(step, '', (text, path) => {
      const category = forbiddenCategory(text);
      if (category) out.push({ stepKey: step.key, path, text, category });
    });
  }
  (target.allowedApiPaths ?? []).forEach((p, i) => {
    const category = forbiddenCategory(p);
    if (category) out.push({ stepKey: '(target)', path: `allowedApiPaths.${i}`, text: p, category });
  });
  return out;
}

export class ForbiddenAutomationError extends Error {
  constructor(
    readonly targetId: string,
    readonly findings: ForbiddenFinding[],
  ) {
    super(
      `Target "${targetId}" automates something only a person may do:\n` +
        findings.map((f) => `  step ${f.stepKey}, ${f.path}: "${f.text}" looks like a ${f.category} control`).join('\n'),
    );
    this.name = 'ForbiddenAutomationError';
  }
}

/** Throws `ForbiddenAutomationError` when an automated step refers to a hand-only control. */
export function assertNoForbiddenAutomation(target: Pick<Target, 'steps'> & { id?: string; allowedApiPaths?: readonly string[] }): void {
  const findings = findForbiddenAutomation(target);
  if (findings.length) throw new ForbiddenAutomationError(target.id ?? '?', findings);
}
