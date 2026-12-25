/**
 * Reading a government status email (Tal 2026-12-05: "watch over emails that update status of request").
 * Pure functions, no I/O. Three questions, each answered conservatively:
 *
 *   1. Is the sender the portal? Its address must be on the portal's own host (or a subdomain), or on a host
 *      or address listed in BO_STATUS_WATCHER_SENDERS. Anything else is not read at all.
 *   2. Which filed request is it about? The government reference must appear in the subject or body as a whole
 *      token. No reference we know: no request (we never match by name or date).
 *   3. What does it say? Wording patterns in English and French. No pattern, or two that disagree: unrecognised,
 *      and a person reads it.
 *
 * The exact senders and subjects of each portal are confirmed at the first real filing of each country; until
 * then these are general patterns, and everything that could cost a customer (a refusal, a correction, an
 * approval for a family) goes to a person through "Needs attention" whatever the pattern says.
 */
import type { MailboxMessage } from '../agency-mailbox/extract';
import { htmlToText } from '../agency-mailbox/extract';

export type StatusEmailKind = 'received' | 'in_process' | 'correction' | 'approved' | 'rejected' | 'unrecognised';

const hostOf = (address: string): string => address.trim().toLowerCase().split('@')[1] ?? '';
const within = (host: string, parent: string): boolean => host === parent || host.endsWith(`.${parent}`);

/** True when `from` is an address of one of the portal hosts, or is listed as an extra sender (an address or a host). */
export function isPortalSender(from: string, portalHosts: readonly string[], extra: readonly string[] = []): boolean {
  const address = from.trim().toLowerCase();
  const host = hostOf(address);
  if (!host) return false;
  if (extra.some((e) => (e.includes('@') ? e === address : within(host, e)))) return true;
  return portalHosts.some((p) => !!p && within(host, p));
}

/** `BO_STATUS_WATCHER_SENDERS`: comma-separated addresses or hosts, lower case. */
export const parseSenders = (raw: string | undefined): string[] =>
  (raw ?? '').split(',').map((s) => s.trim().toLowerCase()).filter((s) => /^[a-z0-9._%+-]*@?[a-z0-9.-]+\.[a-z]{2,}$/.test(s));

const bodyOf = (m: Pick<MailboxMessage, 'subject' | 'text' | 'html'>): string => `${m.subject}\n${m.text || htmlToText(m.html ?? '')}`;
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The one reference of `references` the message names (as a whole token, any letter case). Two different
 * references in one message, or none: null.
 */
export function findReference<T extends { reference: string }>(m: Pick<MailboxMessage, 'subject' | 'text' | 'html'>, references: readonly T[]): T | null {
  const body = bodyOf(m);
  const hits = references.filter((r) => r.reference.length >= 4 && new RegExp(`(?<![A-Za-z0-9])${escape(r.reference)}(?![A-Za-z0-9])`, 'i').test(body));
  const distinct = new Set(hits.map((h) => h.reference.toLowerCase()));
  return distinct.size === 1 ? hits[0]! : null;
}

const PATTERNS: Array<{ kind: Exclude<StatusEmailKind, 'unrecognised'>; re: RegExp }> = [
  { kind: 'rejected', re: /\b(?:reject(?:ed|ion)|refus(?:ed|al|ée?)|denied|declined|not\s+(?:been\s+)?approved|unsuccessful|rejet(?:ée?)?)\b/i },
  { kind: 'correction', re: /\b(?:correct(?:ion|ions)?\s+(?:is\s+|are\s+)?(?:required|needed|requested)|additional\s+(?:information|documents?)|further\s+(?:information|documents?)|incomplete|re-?submit|amend(?:ment)?|missing\s+(?:information|documents?)|compl[ée]ment|pi[èe]ces?\s+manquantes?|[àa]\s+corriger)\b/i },
  { kind: 'approved', re: /\b(?:approved|granted|has\s+been\s+issued|is\s+(?:now\s+)?issued|your\s+e-?visa\s+is\s+(?:attached|ready)|accord[ée]e?|approuv[ée]e?|d[ée]livr[ée]e?)\b/i },
  { kind: 'in_process', re: /\b(?:under\s+(?:review|process(?:ing)?|consideration|examination)|being\s+(?:processed|reviewed|examined)|in\s+process(?:ing)?|is\s+processing|en\s+cours\s+de\s+traitement|en\s+cours\s+d['’]examen)\b/i },
  { kind: 'received', re: /\b(?:(?:has\s+been|was|successfully)\s+(?:received|submitted|registered)|acknowledge?ment|payment\s+(?:received|accepted|confirmed|successful)|application\s+accepted|bien\s+(?:re[çc]ue?|enregistr[ée]e?))\b/i },
];

/**
 * What we know of a portal's real emails, from a real one a person showed us. A country listed here is still
 * read with the general patterns too; these only add its own sender hosts and its exact wording.
 *
 * MA (a real approval email, shown by Tal 2026-12-12; made-up numbers here): sent by noreply@maec.gov.ma (the ministry, not the
 * portal's host). Subject "Issuance of eVisa - ISR-26-000111". Body in Arabic, English and French: "Your eVisa
 * application N° ISR-26-000111-05 is accepted, please download electronic visa in attachment." The number is the
 * request's reference plus a two-digit number of the traveler. One PDF, "EVISA_ISR-26-000111-05.pdf": the visa.
 */
export const PORTAL_EMAIL_FORMATS: Record<string, { senderHosts: string[]; approved: RegExp[] }> = {
  MA: {
    senderHosts: ['maec.gov.ma'],
    approved: [/\bissuance\s+of\s+e-?visa\b/i, /\be-?visa\s+application\s+N°?[^.\n]{0,60}\bis\s+accepted\b/i, /\bdemande\s+e-?visa\s+N°?[^.\n]{0,60}\best\s+accept[ée]e\b/i],
  },
};

/**
 * What the email says. One kind of wording: that kind. A decision or a correction next to softer wording
 * ("received", "in process") wins, because those emails often quote the request's history. Two of rejected,
 * correction and approved together: unrecognised.
 */
export function classifyStatusEmail(m: Pick<MailboxMessage, 'subject' | 'text' | 'html'>, countryCode?: string | null): StatusEmailKind {
  const body = bodyOf(m);
  const found = PATTERNS.filter((p) => p.re.test(body)).map((p) => p.kind);
  // The portal's own approval wording counts as "approved" (a refusal or correction next to it still makes it unclear).
  const format = countryCode ? PORTAL_EMAIL_FORMATS[countryCode] : undefined;
  if (format?.approved.some((re) => re.test(body)) && !found.includes('approved')) found.push('approved');
  const strong = found.filter((k) => k === 'rejected' || k === 'correction' || k === 'approved');
  if (strong.length > 1) return 'unrecognised';
  if (strong.length === 1) return strong[0]!;
  if (found.includes('in_process')) return 'in_process';
  if (found.includes('received')) return 'received';
  return 'unrecognised';
}

/**
 * The traveler number after the reference ("ISR-26-000111-05" → 5), when the message gives exactly one; null
 * when it gives none or two different ones.
 */
export function referenceSuffix(m: Pick<MailboxMessage, 'subject' | 'text' | 'html'>, reference: string): number | null {
  const re = new RegExp(`(?<![A-Za-z0-9])${escape(reference)}-(\\d{1,3})(?![A-Za-z0-9])`, 'gi');
  const found = new Set([...bodyOf(m).matchAll(re)].map((x) => Number(x[1])));
  return found.size === 1 ? [...found][0]! : null;
}

/**
 * Which traveler each approval email is for (Tal 2026-12-12: the suffix follows the order the beneficiaries were
 * added during the request). We do not assume where the numbering starts: only when one email per traveler has
 * arrived, each with its own suffix, are the suffixes put in order next to the travelers in the order we entered
 * them. Fewer emails than travelers, or a repeated suffix: no mapping yet (null).
 */
export function travelersBySuffix(suffixes: readonly number[], travelers: readonly string[]): Map<number, string> | null {
  const distinct = [...new Set(suffixes)].sort((a, b) => a - b);
  if (travelers.length < 2 || distinct.length !== travelers.length || distinct.length !== suffixes.length) return null;
  return new Map(distinct.map((s, i) => [s, travelers[i]!]));
}

export interface MessageAttachment { filename: string; mime: string; bytes: Uint8Array }
const DECISION_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const MAX_DECISION_BYTES = 10 * 1024 * 1024;

/** The visa file of an approval email: its only PDF or image attachment of a sane size. Two candidates: none (a person picks). */
export function decisionFile(attachments: readonly MessageAttachment[] | undefined): { bytes: Uint8Array; mime: string } | null {
  const files = (attachments ?? []).filter((a) => DECISION_MIMES.has(a.mime) && a.bytes.byteLength > 0 && a.bytes.byteLength <= MAX_DECISION_BYTES);
  const pdfs = files.filter((a) => a.mime === 'application/pdf');
  const pick = pdfs.length === 1 ? pdfs[0]! : pdfs.length === 0 && files.length === 1 ? files[0]! : null;
  return pick ? { bytes: pick.bytes, mime: pick.mime } : null;
}
