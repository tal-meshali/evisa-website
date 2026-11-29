import { describe, expect, it } from 'vitest';
import { FORM_CHANGE_KINDS, REFUND_REASON_CODES } from '@evisa/db';
import {
  assistRows, groupByOrder, isUuid, NEUTRAL_FILE_NAME, neutralFileName, nextCopyRow, parseQueueFilters, queueQueryString,
  REFUND_REASONS, refundReasonKeyOf, REPORT_KINDS, reportKindKeyOf, toFilingData,
} from '@/lib/mapping';
import { detailHref } from '@/lib/paths';

describe('service vocabulary', () => {
  it('maps every refund reason to a code the service accepts, and back', () => {
    for (const [key, code] of Object.entries(REFUND_REASONS)) {
      expect(REFUND_REASON_CODES).toContain(code);
      expect(refundReasonKeyOf(code)).toBe(key);
    }
  });
  it('maps every form-change kind to a service kind, and back', () => {
    for (const [key, code] of Object.entries(REPORT_KINDS)) {
      expect(FORM_CHANGE_KINDS).toContain(code);
      expect(reportKindKeyOf(code)).toBe(key);
    }
  });
});

describe('queue filters', () => {
  it('keeps only known values and round-trips through the query string', () => {
    const f = parseQueueFilters({ status: 'ready_to_submit', country: 'LK', page: '2', q: 'TESTER' }, ['LK', 'VN']);
    expect(f.status).toBe('ready_to_submit');
    expect(f.country).toBe('LK');
    const again = parseQueueFilters(Object.fromEntries(new URLSearchParams(queueQueryString(f, { includeQ: true }))), ['LK', 'VN']);
    expect(again).toEqual(f);
  });
  it('drops an unknown status or country', () => {
    const f = parseQueueFilters({ status: 'hacked', country: 'XX' }, ['LK']);
    expect(f.status).toBeFalsy();
    expect(f.country).toBeFalsy();
  });
  it('groups rows by order, keeping first-seen order', () => {
    const rows = [{ orderId: 'a', orderNo: 'DV-1' }, { orderId: 'b', orderNo: 'DV-2' }, { orderId: 'a', orderNo: 'DV-1' }] as never[];
    const g = groupByOrder(rows);
    expect(g.map((x) => x.orderNo)).toEqual(['DV-1', 'DV-2']);
    expect(g[0]!.rows).toHaveLength(2);
  });
});

describe('ids and paths', () => {
  it('accepts UUIDs only', () => {
    expect(isUuid('6f1c2b8e-0d4a-4c1e-9b7a-2f3e4d5c6b7a')).toBe(true);
    expect(isUuid('ZZ1234567')).toBe(false);
    expect(isUuid('')).toBe(false);
  });
  it('builds detail links without any traveler value', () => {
    expect(detailHref('DV-10001', '6f1c2b8e-0d4a-4c1e-9b7a-2f3e4d5c6b7a', 'submission', { dialog: 'submit', x: undefined }))
      .toBe('/orders/DV-10001/6f1c2b8e-0d4a-4c1e-9b7a-2f3e4d5c6b7a?tab=submission&dialog=submit');
  });
});

describe('filing data for the assist sheet', () => {
  const config = { documents: [
    { kind: 'photo', sentToGovernment: true }, { kind: 'passportPage', sentToGovernment: true }, { kind: 'supportingPdf', sentToGovernment: false },
  ] } as never;
  const doc = (id: string, kind: string, source: string, extra: object = {}) => ({ documentId: id, kind, source, mime: 'image/jpeg', superseded: false, deleted: false, ...extra });
  it('prefers the prepared file, gives neutral names and uses the agency mailbox', () => {
    const data = toFilingData({
      unit: 'family', orderNo: 'DV-10001', tripAnswers: {}, agencyMailbox: 'filings@agency.test', config,
      travelers: [
        { applicationId: 'a1', answers: { 'passport.number': 'ZZ1234567' }, documents: [doc('d1', 'photo', 'traveler'), doc('d2', 'photo', 'derived'), doc('d3', 'passportPage', 'traveler')] },
        { applicationId: 'a2', answers: {}, documents: [doc('d4', 'photo', 'traveler', { superseded: true }), doc('d5', 'supportingPdf', 'traveler')] },
      ],
    });
    expect(data.travelers.map((x) => x.role)).toEqual(['applicant', 'beneficiary']);
    expect(data.documents.map((d) => d.documentId)).toEqual(['d2', 'd3']);
    for (const d of data.documents) {
      expect(d.fileName).toMatch(NEUTRAL_FILE_NAME);
      expect(d.fileName).not.toContain('ZZ1234567');
    }
    expect(data.agencyMailbox).toBe('filings@agency.test');
  });
  it('names files by order, kind and position only', () => {
    expect(neutralFileName('DV-10001', 'passportPage', 2, 'application/pdf')).toBe('DV-10001-passportPage-2.pdf');
  });
  it('group filings make every traveler a member', () => {
    const data = toFilingData({ unit: 'group', orderNo: 'DV-10001', tripAnswers: {}, agencyMailbox: '', config, travelers: [{ applicationId: 'a', answers: {}, documents: [] }, { applicationId: 'b', answers: {}, documents: [] }] });
    expect(data.travelers.every((x) => x.role === 'member')).toBe(true);
    expect(data.agencyMailbox).toBeNull();
  });
});

describe('copy and advance', () => {
  const sheet = { pages: [{ sections: [{ entries: [
    { officialName: 'a', value: '1', empty: false, required: true, transform: 'none' },
    { officialName: 'b', value: '', empty: true, required: false, transform: 'none' },
    { officialName: 'c', value: '', empty: true, required: true, transform: 'none' },
  ] }] }, { sections: [{ entries: [{ officialName: 'd', value: '4', empty: false, required: true, transform: 'upper' }] }] }] } as never;
  it('flattens rows and skips blank and missing ones', () => {
    const rows = assistRows(sheet);
    expect(rows.map((r) => r.state)).toEqual(['value', 'blank', 'missing', 'value']);
    expect(nextCopyRow(rows, rows[0]!.id)?.officialName).toBe('d');
    expect(nextCopyRow(rows, rows[3]!.id)).toBeNull();
  });
});
