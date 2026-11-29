/**
 * Static guard for targets: automated steps may not touch anything that looks like a control only a
 * person may use (CONTRACTS ground rule 3).
 *
 * It reads every string inside every automated step (selectors, labels, names, keys, reasons, API names)
 * and refuses words that look like a CAPTCHA, a one-time code, a card field, a declaration or terms box,
 * a payment control or the final submit. It is blunt on purpose and has no allow-list: a control it
 * refuses is done by hand, which is always permitted. Run it on every target, on every change.
 */
import { isAutomatedStep, type Target } from './target-schema';

export type ForbiddenCategory = 'captcha' | 'oneTimeCode' | 'card' | 'declaration' | 'payment' | 'finalSubmit';

export interface ForbiddenFinding {
  stepKey: string;
  /** Where in the step the text sits, for example `fields.2.selector`. */
  path: string;
  text: string;
  category: ForbiddenCategory;
}

/** Lower-case words of a selector or label: split on anything that is not a letter or digit, and on camelCase. */
export function tokens(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

const hasSeq = (t: string[], a: string, b: string) => t.some((w, i) => w === a && t[i + 1] === b);
const hasAny = (t: string[], words: string[]) => t.some((w) => words.includes(w));

/** The category a text falls in, or null when it looks harmless. */
export function forbiddenCategory(text: string): ForbiddenCategory | null {
  const flat = text.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const t = tokens(text);
  if (flat.includes('captcha') || hasAny(t, ['turnstile', 'robot'])) return 'captcha';
  if (
    hasAny(t, ['otp', 'totp', '3ds', 'passcode', 'mfa', '2fa']) ||
    flat.includes('onetime') ||
    flat.includes('verificationcode') ||
    flat.includes('securitycode') ||
    flat.includes('smscode') ||
    flat.includes('emailcode')
  )
    return 'oneTimeCode';
  // "ID card number" is an identity document, not a bank card: drop that pair of words before looking.
  const noId = t.filter((w, i) => !(w === 'card' && ['id', 'identity'].includes(t[i - 1] ?? '')));
  const noIdFlat = noId.join('');
  if (
    noId.includes('card') ||
    hasAny(t, ['cvv', 'cvc', 'cvv2', 'pan', 'iban']) ||
    noIdFlat.includes('creditcard') ||
    noIdFlat.includes('debitcard') ||
    noIdFlat.includes('cardnumber') ||
    noIdFlat.includes('ccnum') ||
    hasSeq(t, 'cc', 'number')
  )
    return 'card';
  if (
    flat.includes('declar') ||
    hasAny(t, ['terms', 'tos', 'agree', 'agreement', 'consent', 'swear', 'sworn', 'attest', 'conditions', 'conds', 'iconfirm']) ||
    hasSeq(t, 'i', 'confirm') ||
    hasSeq(t, 'i', 'accept')
  )
    return 'declaration';
  if (hasAny(t, ['pay', 'payment', 'payments', 'checkout', 'billing'])) return 'payment';
  if (hasAny(t, ['submit', 'finalsubmit', 'validate'])) return 'finalSubmit';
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
      visit(k, `${here} (name)`);
      walk(v, here, visit);
    }
}

/** Every forbidden reference in the automated steps of a target. Empty = clean. */
export function findForbiddenAutomation(target: Pick<Target, 'steps'>): ForbiddenFinding[] {
  const out: ForbiddenFinding[] = [];
  for (const step of target.steps) {
    if (!isAutomatedStep(step)) continue;
    walk(step, '', (text, path) => {
      const category = forbiddenCategory(text);
      if (category) out.push({ stepKey: step.key, path, text, category });
    });
  }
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
export function assertNoForbiddenAutomation(target: Pick<Target, 'steps'> & { id?: string }): void {
  const findings = findForbiddenAutomation(target);
  if (findings.length) throw new ForbiddenAutomationError(target.id ?? '?', findings);
}
