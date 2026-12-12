/**
 * The mailbox status watcher (Tal 2026-12-05): a scheduled job that reads the agency mailbox and moves filed
 * requests on from the government's own emails. Server only.
 *
 *   in process   Submitted → In process
 *   approved     with the visa file attached, one traveler waiting: the decision is recorded and the customer
 *                gets the download link. A family's approval goes to a person
 *   correction, refusal, anything not understood: a "Needs attention" task. The job never guesses
 *   no email after the government's stated time: a "Needs attention" task to check the portal's status page
 *
 * Every message is applied once (by Message-ID). Messages are read, never moved, flagged or deleted. Nothing of
 * a message is logged or stored apart from its Message-ID, sender, time and kind; an approval's attachment is
 * stored as the decision file, exactly as received.
 *
 * Runs in this server process every BO_STATUS_WATCHER_POLL_MS (default 5 minutes) from the server's start,
 * and from POST /api/jobs/status-watcher for a scheduler (cron). BO_STATUS_WATCHER=off turns it off.
 */
import 'server-only';
import { MAILBOX_CLOCK_SKEW_MS, allowedHostsFor, type MailboxMessage } from '../agency-mailbox/extract';
import { mailboxSource } from '../agency-mailbox/source';
import { offeredCountries } from '../countries';
import { ENV } from '../env';
import { watcherApply, watcherAttention, watcherFilings, watcherHandled, watcherNoNews, type WatchedFiling } from '../services';
import { classifyStatusEmail, decisionFile, findReference, isPortalSender, parseSenders, PORTAL_EMAIL_FORMATS, referenceSuffix, travelersBySuffix } from './classify';

export interface WatcherRun {
  state: 'off' | 'ok' | 'unreadable';
  /** Messages applied this run, by outcome. */
  applied: { noted: number; in_process: number; approved: number; needs_attention: number };
  noNews: number;
}

const env = process.env;
export const statusWatcherOn = (): boolean => (env.BO_STATUS_WATCHER ?? 'on') !== 'off' && !!ENV.agencyMailbox && !!mailboxSource();

/** A status-looking email that names no request we filed is flagged only once it is this old (a reference is saved minutes after filing). */
const UNMATCHED_AFTER_MS = 30 * 60_000;
/** A family's approvals arrive one email per traveler. An approval waits this long for the rest of its set before a person gets it. */
const FAMILY_SET_WAIT_MS = 24 * 3600_000;
const DAY = 24 * 3600_000;

/** Portal hosts per offered country (the official site's host; the development override counts for every country). */
function portalHosts(): Array<{ code: string; hosts: string[] }> {
  return offeredCountries().map((c) => ({ code: c.code, hosts: [...allowedHostsFor([c.portal.officialUrl, ENV.portalUrlOverride]), ...(PORTAL_EMAIL_FORMATS[c.code]?.senderHosts ?? [])] }));
}

export async function runStatusWatcher(now: Date = new Date()): Promise<WatcherRun> {
  const out: WatcherRun = { state: 'off', applied: { noted: 0, in_process: 0, approved: 0, needs_attention: 0 }, noNews: 0 };
  const source = (env.BO_STATUS_WATCHER ?? 'on') !== 'off' && ENV.agencyMailbox ? mailboxSource() : null;
  if (!source) return out;
  out.state = 'ok';

  const filings = await watcherFilings();
  if (filings.length) {
    const oldest = Math.min(...filings.map((f) => f.submittedAt.getTime()));
    let messages: MailboxMessage[];
    try {
      messages = await source.read(new Date(Math.max(oldest, now.getTime() - 60 * DAY) - MAILBOX_CLOCK_SKEW_MS), 300);
    } catch {
      // One task per day while it lasts; no detail of the failure (it could quote the mailbox settings).
      await watcherAttention({ kind: 'mailbox_unreadable', basis: `mailbox-unreadable:${now.toISOString().slice(0, 10)}`, detail: 'The agency mailbox could not be read by the status watcher.' });
      out.state = 'unreadable';
      messages = [];
    }
    const hosts = portalHosts();
    const extra = parseSenders(env.BO_STATUS_WATCHER_SENDERS);
    const address = ENV.agencyMailbox.toLowerCase();
    const candidates = messages
      .filter((m) => m.to.includes(address) && isPortalSender(m.from, hosts.flatMap((h) => h.hosts), extra))
      .sort((a, b) => a.receivedAt.getTime() - b.receivedAt.getTime());
    const handled = new Set(candidates.length ? await watcherHandled(candidates.map((m) => m.id)) : []);

    // Families: one approval email per traveler, numbered by the reference's suffix. Per filing, the suffixes of
    // every approval in the mailbox (applied before or not), so the whole set can be put next to the travelers.
    const familySets = new Map<string, Map<string, number>>();
    for (const m of candidates) {
      const country = hosts.find((h) => isPortalSender(m.from, h.hosts))?.code ?? null;
      const filing = findReference(m, country ? filings.filter((f) => f.countryCode === country) : filings);
      if (!filing || filing.travelers.length < 2 || classifyStatusEmail(m, country) !== 'approved' || !decisionFile(m.attachments)) continue;
      const suffix = referenceSuffix(m, filing.reference);
      if (suffix === null) continue;
      familySets.set(filing.filingId, (familySets.get(filing.filingId) ?? new Map<string, number>()).set(m.id, suffix));
    }

    for (const m of candidates) {
      if (handled.has(m.id)) continue;
      const country = hosts.find((h) => isPortalSender(m.from, h.hosts))?.code ?? null;
      const pool: WatchedFiling[] = country ? filings.filter((f) => f.countryCode === country) : filings;
      const filing = findReference(m, pool);
      const kind = classifyStatusEmail(m, country);
      if (filing) {
        // Mail from before the filing was submitted belongs to the filing steps (the link, the code), not to its status.
        if (m.receivedAt.getTime() < filing.submittedAt.getTime() - MAILBOX_CLOCK_SKEW_MS) continue;
        let applicationId: string | null = null;
        const set = familySets.get(filing.filingId);
        if (set?.has(m.id)) {
          const byTraveler = travelersBySuffix([...set.values()], filing.travelers);
          // The set is not complete yet: wait for the other travelers' emails (a day at most, then a person gets this one).
          if (!byTraveler && now.getTime() - m.receivedAt.getTime() < FAMILY_SET_WAIT_MS) continue;
          applicationId = byTraveler?.get(set.get(m.id)!) ?? null;
        }
        const r = await watcherApply({
          messageId: m.id, receivedAt: m.receivedAt, sender: m.from, countryCode: filing.countryCode, kind, filingId: filing.filingId,
          file: kind === 'approved' ? decisionFile(m.attachments) : null, applicationId,
        });
        if (r.ok && !r.value.already) out.applied[r.value.outcome] += 1;
      } else if (kind !== 'unrecognised' && now.getTime() - m.receivedAt.getTime() > UNMATCHED_AFTER_MS) {
        // It reads like a status email but names no request we filed. Link and code emails (no status wording) are left alone.
        const r = await watcherApply({ messageId: m.id, receivedAt: m.receivedAt, sender: m.from, countryCode: country, kind, filingId: null });
        if (r.ok && !r.value.already) out.applied.needs_attention += 1;
      }
    }
  }

  const alarms = await watcherNoNews();
  if (alarms.ok) out.noNews = alarms.value.filingIds.length;
  return out;
}

const g = globalThis as typeof globalThis & { __evisaStatusWatcher?: ReturnType<typeof setInterval>; __evisaStatusWatcherRun?: Promise<WatcherRun> };

/** One run at a time in this process. */
export function runStatusWatcherOnce(): Promise<WatcherRun> {
  g.__evisaStatusWatcherRun ??= runStatusWatcher().finally(() => { g.__evisaStatusWatcherRun = undefined; });
  return g.__evisaStatusWatcherRun;
}

/** Keeps the watcher going in this server process. Started with the server (`instrumentation.ts`), like the automatic filer. */
export function ensureStatusWatcher(): void {
  if (g.__evisaStatusWatcher || !statusWatcherOn()) return;
  const tick = () => { void runStatusWatcherOnce().catch(() => undefined); };
  g.__evisaStatusWatcher = setInterval(tick, Math.max(30_000, Number(env.BO_STATUS_WATCHER_POLL_MS) || 5 * 60_000));
  g.__evisaStatusWatcher.unref?.();
  tick();
}
