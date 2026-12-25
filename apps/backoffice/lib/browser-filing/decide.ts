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
