/** When a filing's run may start (lib/browser-filing/decide.ts). */
import { describe, expect, it } from 'vitest';
import { startRefusal } from '@/lib/browser-filing/decide';

describe('startRefusal', () => {
  const base = { filingId: 'b', open: [] as string[], live: true, auto: true, maxOpen: 2 };
  it('one live run at a time, whoever starts it: the runs share the agency mailbox', () => {
    expect(startRefusal(base)).toBeNull();
    expect(startRefusal({ ...base, open: ['a'] })).toBe('busy');
    expect(startRefusal({ ...base, open: ['a'], auto: false })).toBe('mailboxBusy');
  });
  it('never two runs of one filing', () => {
    for (const live of [true, false]) for (const auto of [true, false]) expect(startRefusal({ ...base, live, auto, open: ['b'] })).toBe('running');
  });
  it('the mock keeps its limit for automatic starts only', () => {
    expect(startRefusal({ ...base, live: false, open: ['a'] })).toBeNull();
    expect(startRefusal({ ...base, live: false, open: ['a', 'c'] })).toBe('busy');
    expect(startRefusal({ ...base, live: false, auto: false, open: ['a', 'c'] })).toBeNull();
  });
});
