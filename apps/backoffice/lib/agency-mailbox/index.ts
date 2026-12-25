/**
 * The agency-mailbox steps of one filing, read when the submission panel renders (Tal 2026-12-03). For the
 * current mailbox step, the oldest matching message since the step before it was done completes it; then the
 * next one is tried (Morocco sends the link, then the code). Done steps show their link or code again until
 * the filing is submitted. Server only.
 */
import 'server-only';
import type { FilingStepView, FilingView, StaffActor } from '../services';
import { completeFromMailbox } from '../services';
import { allowedHostsFor, findById, MAILBOX_CLOCK_SKEW_MS, pickMessages, type MailboxFind, type MailboxMessage, type MailboxStepKind } from './extract';
import { mailboxSource, type MailboxSourceKind } from './source';

export interface MailboxSteps {
  /** `off`: no mailbox reader is set up; a person ticks the mailbox steps. */
  reader: MailboxSourceKind | 'off';
  /** The mailbox could not be read this time. */
  readFailed: boolean;
  steps: FilingStepView[];
  /** Per mailbox step: the link or code it was completed from. */
  found: Record<string, { link: string | null; code: string | null; receivedAt: Date }>;
}

const DAY = 24 * 3600_000;

export async function mailboxSteps(actor: StaffActor, f: FilingView, opts: { address: string | null; portalUrls: string[]; now?: Date; hold?: boolean }): Promise<MailboxSteps> {
  let steps = f.steps;
  const out: MailboxSteps = { reader: 'off', readFailed: false, steps, found: {} };
  const source = mailboxSource();
  if (!source || !opts.address || f.submittedAt || !steps.some((s) => s.mode === 'mailbox')) return out;
  out.reader = source.kind;
  const now = opts.now ?? new Date();
  const readyTimes = f.travelers.map((x) => x.readyBy?.at.getTime()).filter((x): x is number => typeof x === 'number');
  const readyAt = readyTimes.length ? new Date(Math.max(...readyTimes)) : new Date(now.getTime() - DAY);
  const hosts = allowedHostsFor(opts.portalUrls);

  let messages: MailboxMessage[];
  try {
    messages = await source.read(new Date(readyAt.getTime() - MAILBOX_CLOCK_SKEW_MS));
  } catch {
    out.readFailed = true;
    return out;
  }

  // `hold`: another filing's run is waiting for its own emails in the same mailbox; no message is taken here now.
  for (let round = 0; round < (opts.hold ? 0 : 4); round++) {
    const current = steps.find((s) => s.current);
    if (!current || current.mode !== 'mailbox' || current.done) break;
    const before = steps.filter((s) => s.position < current.position && s.done && (s.mode === 'person' || s.mode === 'mailbox'));
    const since = before.length ? new Date(Math.max(...before.map((s) => s.doneAt!.getTime()))) : readyAt;
    const used = new Set(steps.map((s) => s.doneBasis).filter((b): b is string => !!b && b.startsWith('mailbox:')).map((b) => b.slice('mailbox:'.length)));
    const picks = pickMessages(messages, { kind: current.kind as MailboxStepKind, address: opts.address, since, allowedHosts: hosts, exclude: used });
    let advanced = false;
    for (const pick of picks) {
      const r = await completeFromMailbox(actor, { filingId: f.filingId, stepKey: current.stepKey, messageId: pick.message.id });
      if (r.ok) { steps = r.value.steps; advanced = true; break; }
      if (r.code !== 'mailbox_message_used') break;
    }
    if (!advanced) break;
  }

  for (const s of steps) {
    if (s.mode !== 'mailbox' || !s.doneBasis?.startsWith('mailbox:')) continue;
    const hit: MailboxFind | null = findById(messages, s.doneBasis.slice('mailbox:'.length), hosts);
    if (hit) out.found[s.stepKey] = { link: s.kind === 'emailLink' ? hit.link : null, code: s.kind === 'otp' ? hit.code : null, receivedAt: hit.message.receivedAt };
  }
  out.steps = steps;
  return out;
}
