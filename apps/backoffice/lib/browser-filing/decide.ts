/** The decisions before a run starts. Pure: no I/O, unit-tested directly. */

/**
 * May a run start on this filing now? Live runs go one at a time: every filing (two filings of one order too)
 * gives the portal the same agency mailbox, and the portal's emails do not say which request they belong to, so
 * two open runs could each take the other's link or code. That holds to the end of a run, not only up to its
 * first code: an expired session is resumed with a new emailed code. The mock runs up to `maxOpen`.
 * `open`: the filings with a run going or starting. An automatic start that is told `busy` is tried again later.
 */
export function startRefusal(p: { filingId: string; open: readonly string[]; live: boolean; auto: boolean; maxOpen: number }): 'running' | 'busy' | 'mailboxBusy' | null {
  if (p.open.includes(p.filingId)) return 'running';
  if (p.live && p.open.length > 0) return p.auto ? 'busy' : 'mailboxBusy';
  if (p.auto && p.open.length >= p.maxOpen) return 'busy';
  return null;
}

/** The request part of a Morocco number: ISR-26-NNNNNN, also from a traveler's ISR-26-NNNNNN-NN. Null for anything else. */
export function requestNumber(raw: string | null | undefined): string | null {
  return /^([A-Z]{3}-\d{2}-\d{6})(-\d{2})?$/.exec((raw ?? '').trim().toUpperCase())?.[1] ?? null;
}

export type StartPlan =
  /** A new request, with a new CAPTCHA. `known`: the request that stays on the portal, when there is one. */
  | { kind: 'new'; known: string | null }
  /** Continue the request that exists: no CAPTCHA. */
  | { kind: 'resume'; reference: string }
  /** A reference is saved that is not a request number: a person corrects it or asks for a new request. */
  | { kind: 'badReference'; reference: string };

/**
 * What starting a run on this filing does. A live filing that has a portal request goes on with it: a second
 * request for the same travelers is made only when a person asks for one (`newRequest`). The number is the last
 * run's (in memory), or the saved reference, which wins when it was saved after that run ended (a correction).
 * The mock cannot resume, and an automatic start is only ever a filing's first.
 */
export function startPlan(p: {
  live: boolean;
  auto?: boolean;
  newRequest?: boolean;
  run: { reference: string | null; endedAt: Date | null } | null;
  saved: { reference: string | null; at: Date | null };
}): StartPlan {
  const saved = p.saved.reference?.trim() || null;
  const corrected = !!saved && !!p.saved.at && !!p.run?.endedAt && p.saved.at > p.run.endedAt;
  const raw = corrected ? saved : (p.run?.reference?.trim() || saved);
  const reference = requestNumber(raw);
  if (!p.live || p.auto || p.newRequest || !raw) return { kind: 'new', known: p.live ? (reference ?? raw) : null };
  return reference ? { kind: 'resume', reference } : { kind: 'badReference', reference: raw };
}
