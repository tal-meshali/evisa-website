/** A run's stop reason → staff-facing text (lib/browser-filing/reason.ts). Fake data only. */
import { describe, expect, it } from 'vitest';
import type { StopReason } from '@evisa/portal-runner';
import { stopReasonText } from '@/lib/browser-filing/reason';
import { en } from '@/messages/en';

describe('stop reason text', () => {
  it('reads a portal refusal as the portal\'s own words, not as a changed form', () => {
    const text = stopReasonText('portalRefused', 'Passport expiry date: "The validity of your passport must be greater than 90 days"');
    expect(text).toBe('The portal refused: Passport expiry date: "The validity of your passport must be greater than 90 days"');
    expect(text).not.toMatch(/form has changed/);
  });
  it('reads a portal technical error as try again later', () => {
    expect(stopReasonText('portalUnavailable', 'Photo upload: "Technical error occurred, please refresh the page and try again"'))
      .toBe('The portal had a technical error: Photo upload: "Technical error occurred, please refresh the page and try again". Try again later.');
  });
  it('keeps the other reasons as "reason: detail"', () => {
    expect(stopReasonText('formChanged', 'Travel conditions: expected 7 boxes, found 8')).toBe('The portal\'s form has changed: Travel conditions: expected 7 boxes, found 8');
    expect(stopReasonText('submitDisabled', null)).toBe('Dry run');
    expect(stopReasonText(null, 'something')).toBe('something');
  });
  it('has a message for every stop reason', () => {
    const reasons: StopReason[] = ['formChanged', 'portalRefused', 'portalUnavailable', 'offPortal', 'noConsent', 'submitDisabled', 'timeout', 'badInput', 'closed'];
    for (const r of reasons) {
      expect(en, r).toHaveProperty([`browser.reason.${r}`]);
      expect(stopReasonText(r, 'x')).not.toMatch(/\{message\}|browser\.reason/);
    }
  });
});
