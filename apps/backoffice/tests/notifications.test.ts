/** The notification bell's server side: the shape it shows, and who may read it. No database. */
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AttentionView } from '@/lib/services';

const session = vi.fn();
const unread = vi.fn();
vi.mock('@/lib/session', () => ({ getSessionState: () => session() }));
vi.mock('@/lib/services', () => ({ unreadAttention: (...a: unknown[]) => unread(...a) }));

import { GET } from '@/app/api/notifications/route';
import { toNotification } from '@/lib/notifications';
import { proxy } from '@/proxy';

const APP = '00000000-0000-4000-8000-000000000001';
const flag = (over: Partial<AttentionView> = {}): AttentionView => ({
  id: '00000000-0000-4000-8000-0000000000aa', kind: 'run_stopped', orderId: null, orderNo: null, applicationId: null, filingId: null, countryCode: null,
  detail: null, createdAt: new Date('2026-12-05T08:00:00Z'), resolvedAt: null, resolvedBy: null, resolution: null, ...over,
});

describe('a notification', () => {
  it('has the title, the text, Israel time, and a link when it belongs to a request', () => {
    expect(toNotification(flag())).toMatchObject({ title: 'Filing run stopped', raised: '5 Dec 2026, 10:00', order: null, detail: null });
    expect(toNotification(flag({ orderNo: 'DV-20001' })).order).toEqual({ orderNo: 'DV-20001', href: '/orders/DV-20001' });
    expect(toNotification(flag({ orderNo: 'DV-20001', applicationId: APP })).order!.href).toBe(`/orders/DV-20001/${APP}`);
  });
  it('shows a detail that says more than the text, not one that repeats it', () => {
    expect(toNotification(flag({ detail: 'Stopped at "Further information".' })).detail).toBe('Stopped at "Further information".');
    expect(toNotification(flag({ kind: 'mailbox_unreadable', detail: 'The agency mailbox could not be read by the status watcher.' })).detail).toBeNull();
  });
});

describe('GET /api/notifications', () => {
  beforeEach(() => { session.mockReset(); unread.mockReset(); });
  it('answers 401 without a complete staff session, and reads nothing', async () => {
    for (const state of ['none', 'enrol', 'no_staff']) {
      session.mockResolvedValue({ state });
      const r = await GET();
      expect([r.status, r.headers.get('cache-control')]).toEqual([401, 'no-store']);
    }
    expect(unread).not.toHaveBeenCalled();
  });
  it('answers the signed-in person\'s unread list, never cached, and 503 when it cannot be read', async () => {
    const actor = { kind: 'staff', id: 'me' };
    session.mockResolvedValue({ state: 'ok', actor });
    unread.mockResolvedValueOnce({ items: [flag()], total: 7 });
    const r = await GET();
    expect([r.status, r.headers.get('cache-control')]).toEqual([200, 'no-store']);
    expect(await r.json()).toMatchObject({ items: [{ title: 'Filing run stopped' }], total: 7 });
    expect(unread).toHaveBeenCalledWith(actor, 50);
    unread.mockRejectedValueOnce(new Error('down'));
    expect((await GET()).status).toBe(503);
  });
  it('is reached without a session cookie (the proxy does not redirect it to sign-in)', () => {
    expect(proxy(new NextRequest('http://localhost:3001/api/notifications')).status).toBe(200);
    expect(proxy(new NextRequest('http://localhost:3001/api/notifications/x')).status).toBe(303);
  });
});
