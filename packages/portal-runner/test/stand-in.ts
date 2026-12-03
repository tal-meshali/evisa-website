/**
 * TEST ONLY: what a person (and the agency mailbox) does during a run, against the LOCAL MOCK only.
 * Production never answers a CAPTCHA or pays automatically; these helpers refuse any non-loopback page.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Page } from 'playwright-core';
import type { MailboxFind, RunEvent, RunHooks, RunInput, RunTraveler } from '../src/index';
import { mockDir } from './mock-server';

function loopbackOnly(url: string) {
  const h = new URL(url).hostname;
  if (h !== '127.0.0.1' && h !== 'localhost') throw new Error(`stand-in refuses ${h}`);
}

/** Reads the mock's fake outbox as if it were the agency mailbox. */
export function mockMailbox(baseUrl: string): RunHooks['mailbox'] {
  loopbackOnly(baseUrl);
  return async (kind, { since, signal }): Promise<MailboxFind | null> => {
    while (!signal.aborted) {
      const { messages } = (await (await fetch(`${baseUrl}/_mock/outbox`)).json()) as { messages: Array<{ to: string; body: string; at: number }> };
      const i = messages.findIndex((m) => m.at * 1000 >= since.getTime() - 2000 && /https?:\/\/\S+/.test(m.body));
      if (kind === 'emailLink' && i >= 0) return { value: messages[i]!.body.match(/https?:\/\/\S+/)![0], messageId: `<outbox-${i}@mock>` };
      await new Promise((r) => setTimeout(r, 300));
    }
    return null;
  };
}

/** Plays the person: solves the mock CAPTCHA and pays with the mock's test card when the run asks. */
export function personStandIn(page: Page, baseUrl: string, opts: { pay?: boolean } = {}) {
  loopbackOnly(baseUrl);
  const events: RunEvent[] = [];
  const event = async (e: RunEvent) => {
    events.push(e);
    if (e.type !== 'handoff' || e.state !== 'waiting') return;
    if (e.kind === 'captcha') {
      const id = (await page.evaluate('S.captchaId')) as string;
      const { answer } = (await (await fetch(`${baseUrl}/_mock/captcha/${id}`)).json()) as { answer: string };
      await page.fill('#captcha', answer);
      await page.click('#btn-email');
    }
    if (e.kind === 'payment' && opts.pay !== false) {
      await page.fill('#cardNumber', '4111111111111111');
      await page.fill('#cardName', 'TEST CARD');
      await page.fill('#expiry', '12/30');
      await page.fill('#cvv', '123');
      await page.click('#btn-pay');
      await page.locator('#otp').waitFor({ state: 'visible' });
      await page.fill('#otp', '123456');
      await page.click('#btn-otp');
    }
  };
  return { events, event };
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
const days = (n: number) => iso(new Date(Date.now() + n * 864e5));

export function fakeTraveler(i: number, role: RunTraveler['role']): RunTraveler {
  const fx = path.join(mockDir(), 'fixtures');
  return {
    ref: `app-${i + 1}`,
    role,
    surname: 'Tester',
    givenNames: ['Alex', 'Jordan', 'River'][i]!,
    dateOfBirth: `${1980 + i * 5}-03-1${i}`,
    placeOfBirth: 'Utopia City',
    sex: i % 2 ? 'M' : 'F',
    nationality: 'ISR',
    residence: 'ISR',
    occupation: 'Employee',
    mobile: `+972 55-555-01${10 + i}`,
    passport: { type: 'ordinary', number: `ZZ${1234501 + i * 11}`, issuingCountry: 'ISR', issuingAuthority: 'Population Authority', issueDate: days(-700), expiryDate: days(2900) },
    files: { photo: path.join(fx, 'photo.jpg'), passportPage: path.join(fx, 'passport_bio.pdf') },
  };
}

export function fakeInput(over: Partial<RunInput> = {}, travelers = 2): RunInput {
  if (!fs.existsSync(path.join(mockDir(), 'fixtures', 'photo.jpg'))) throw new Error('mock fixtures missing');
  return {
    filingId: 'filing-test',
    product: 'evisa-standard',
    mailbox: 'filing-dv00001@agency.example.test',
    trip: { purpose: 'tourism', arrivalDate: days(30), departureDate: days(40), addressInMorocco: 'Riad Example, Fes (fake)' },
    travelers: Array.from({ length: travelers }, (_, i) => fakeTraveler(i, i === 0 ? 'applicant' : 'beneficiary')),
    consent: { submitToGovernment: true, agencyMailbox: true },
    ...over,
  };
}
