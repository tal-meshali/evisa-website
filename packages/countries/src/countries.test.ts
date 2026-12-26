import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { inConfig } from './configs/in';
import { lk } from './configs/lk';
import { ma } from './configs/ma';
import { tz } from './configs/tz';
import { vn } from './configs/vn';
import {
  canGoLive,
  canonicalJson,
  ComingSoonCountry,
  configHash,
  Content,
  CountryConfig,
  Declaration,
  DocumentSpec,
  Faq,
  Fees,
  Field,
  getCountry,
  getCountryBySlug,
  getCountryVersion,
  getOffered,
  governmentAgeBandFor,
  governmentAgeBands,
  GovernmentFee,
  isUrgentTrack,
  selectableProducts,
  standardProductOf,
  urgentProductOf,
  HAND_STEP_KINDS,
  listCountries,
  listCountryVersions,
  LocalizedText,
  OfferedCountry,
  type OfficialMapping,
  parseCountry,
  Portal,
  PRIVATE_KEYS,
  Product,
  PUBLIC_KEYS,
  publicProjection,
  Rule,
  Timing,
  tripDateKeys,
  Verification,
} from './index';
import published from './published.json';
import { KNOWN_RULES } from './rules';
import { SERVICE_DECLARATION_KEYS, serviceDeclarations } from './service-declarations';
import { SHARED_FIELD_KEYS, SHARED_FIELDS } from './shared-fields';
import { type SourceEntry, SOURCES } from './sources.fixture';

const offered = listCountries().filter((c) => c.availability === 'offered');
const clone = <T>(v: T): T => structuredClone(v);
type Code = keyof typeof SOURCES;
const CODES = Object.keys(SOURCES) as Code[];

/** Every object key anywhere inside a value. */
function allKeys(value: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(value)) for (const v of value) allKeys(v, out);
  else if (value !== null && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) {
      out.add(k);
      allKeys(v, out);
    }
  return out;
}

describe('configs parse', () => {
  it.each([lk, ma, vn, tz, inConfig])('$code parses against the schema', (source) => {
    expect(CountryConfig.safeParse(source).success).toBe(true);
  });

  it('offers LK, MA and VN for ISR only, and lists TZ and IN as coming soon', () => {
    expect(listCountries().map((c) => `${c.code}:${c.availability}`)).toEqual([
      'LK:offered',
      'MA:offered',
      'VN:offered',
      'TZ:comingSoon',
      'IN:comingSoon',
    ]);
    for (const c of offered) for (const p of c.products) expect(p.nationalities).toEqual(['ISR']);
  });

  it.each(CODES)('%s files in the unit its portal uses and needs the agency mailbox', (code) => {
    const c = getOffered(code);
    expect(c.portal.filingUnit).toBe(SOURCES[code].filingUnit);
    // Plan decision 3 (default): the agency mailbox is typed on every government form.
    expect(c.portal.needsMailbox).toBe(true);
    expect(c.portal.steps.some((s) => /agency mailbox/.test(s.label.en)), 'a step names the mailbox').toBe(true);
    expect(c.fields.find((f) => f.key === 'email')?.official, 'traveler email is not typed on the portal').toBeUndefined();
  });

  it('limits a Sri Lanka group and a Morocco family to 10 and sets no limit where the portal limit is unknown', () => {
    expect(getOffered('LK').portal.maxGroup).toBe(10);
    expect(getOffered('MA').portal.maxGroup).toBe(10);
    expect(getCountryVersion('MA', 6)).toMatchObject({ version: 6, portal: { filingUnit: 'family' } }); // orders paid under v6 keep it
    expect((getCountryVersion('MA', 6) as OfferedCountry).portal.maxGroup).toBeUndefined();
    expect(getOffered('VN').portal.maxGroup).toBeUndefined();
  });

  it.each(CODES)('%s government fees are the ones the notes record, each with its source', (code) => {
    const c = getOffered(code);
    const src = SOURCES[code];
    const got = c.fees.government.map((g) => {
      const product = c.products.find((p) => p.code === g.product)!;
      return [product.entries, g.amount, g.currency];
    });
    expect(got).toEqual(src.fees);
    for (const g of c.fees.government) {
      expect(g).toMatchObject({ nationality: 'ISR', per: 'traveler', checkedAt: src.feesCheckedAt });
      expect(new URL(g.sourceUrl!).hostname).toBe(src.feesSourceHost);
    }
  });

  it('keeps the service fee a separate placeholder in whole ILS minor units', () => {
    for (const c of offered) {
      expect(c.fees.service).toMatchObject({ currency: 'ILS', placeholder: true });
      expect(Number.isInteger(c.fees.service.amount)).toBe(true);
      expect(allKeys(c.fees).has('total')).toBe(false);
    }
  });

  it('marks unverified timing values as illustrative, and every country marks the undecided ones', () => {
    for (const c of offered) {
      expect(c.timing.illustrative, c.code).toEqual(expect.arrayContaining(['latestDaysBeforeArrival', 'filingPromiseHours']));
      expect(publicProjection(c).timing.illustrative, `${c.code} projection`).toEqual(c.timing.illustrative);
    }
    // Morocco: the live portal wants more than 90 days (seen 2026-12-12); counted from exit, the latest date it could use.
    expect(getOffered('MA').timing).toMatchObject({ passportValidDays: 91, passportValidFrom: 'exit' });
    expect(getOffered('MA').timing.illustrative).toEqual(expect.arrayContaining(['typicalDecisionDays']));
    expect(getOffered('MA').timing.illustrative).not.toContain('passportValidDays');
    // Sri Lanka's 6 months from arrival is read from the official site.
    expect(getOffered('LK').timing.illustrative).not.toContain('passportValidDays');
  });

  it('flags the Tanzania link as a placeholder inside the config and the projection', () => {
    const t = getCountry('TZ')!;
    expect(t).toMatchObject({ availability: 'comingSoon', officialUrlPlaceholder: true });
    expect(publicProjection(t)).toMatchObject({ officialUrlPlaceholder: true });
    for (const c of listCountries()) {
      const url = c.availability === 'offered' ? c.portal.officialUrl : c.officialUrl;
      const flagged = c.availability === 'comingSoon' && c.officialUrlPlaceholder === true;
      expect(new URL(url).hostname.endsWith('.invalid'), `${c.code} placeholder host exactly when flagged`).toBe(flagged);
    }
  });
});

describe('schema ground rules', () => {
  it.each(HAND_STEP_KINDS.map((kind) => ({ kind })))('rejects a $kind step that is not by hand', ({ kind }) => {
    const bad = clone(ma);
    bad.portal.steps.push({ key: 'extraStep', label: { en: 'Extra' }, kind, byHand: false });
    const result = OfferedCountry.safeParse(bad);
    expect(result.success).toBe(false);
    expect(result.error?.issues.some((i) => i.path.join('.').endsWith('byHand'))).toBe(true);
  });

  it.each([lk, ma, vn])('rejects $code when an existing hand step is switched to byHand: false', (source) => {
    const hand = new Set<string>(HAND_STEP_KINDS);
    let tried = 0;
    for (const [i, step] of source.portal.steps.entries()) {
      if (!hand.has(step.kind)) continue;
      tried++;
      const bad = clone(source);
      bad.portal.steps[i]!.byHand = false;
      expect(OfferedCountry.safeParse(bad).success, `${source.code} step ${step.key}`).toBe(false);
    }
    expect(tried).toBeGreaterThan(4);
  });

  it.each([lk, ma, vn])('rejects $code without a finalSubmit step', (source) => {
    const bad = clone(source);
    bad.portal.steps = bad.portal.steps.filter((s) => s.kind !== 'finalSubmit');
    const result = OfferedCountry.safeParse(bad);
    expect(result.success).toBe(false);
    expect(result.error?.issues.some((i) => /finalSubmit/.test(i.message))).toBe(true);
    expect(() => parseCountry(bad)).toThrow(/finalSubmit/);
  });

  it('rejects a field mapped to a page that portal.pages does not list, in the main mapping or in "also"', () => {
    const a = clone(vn);
    a.fields.find((f) => f.key === 'surname')!.official!.page = 'No such page';
    expect(() => parseCountry(a)).toThrow(/fields\.\d+\.official\.page: Page "No such page" is not in portal\.pages/);
    const b = clone(vn);
    b.fields.find((f) => f.key === 'homeAddress')!.official!.also![0]!.page = 'Elsewhere';
    expect(() => parseCountry(b)).toThrow(/official\.also\.0\.page: Page "Elsewhere"/);
    const c = clone(vn);
    c.portal.pages = [...c.portal.pages!, c.portal.pages![0]!];
    expect(() => parseCountry(c)).toThrow(/Duplicate page/);
  });

  it('parseCountry names the country and the path of an ordinary schema error', () => {
    const a = clone(lk);
    a.fees.government[0]!.amount = 1.5;
    expect(() => parseCountry(a)).toThrow(/Country config LK is invalid:\n\s+fees\.government\.0\.amount: /);
    const b = clone(ma) as { availability: string };
    b.availability = 'offerd';
    expect(() => parseCountry(b)).toThrow(/MA is invalid:\n\s+availability: must be "offered" or "comingSoon"/);
    const c = clone(tz) as { officialUrl: string };
    c.officialUrl = 'not a link';
    expect(() => parseCountry(c)).toThrow(/TZ is invalid:\n\s+officialUrl: /);
  });

  it('has every hand step by hand and a review before the final submit in every portal', () => {
    const hand = new Set<string>(HAND_STEP_KINDS);
    for (const c of offered) {
      for (const s of c.portal.steps) if (hand.has(s.kind)) expect(s.byHand, `${c.code} ${s.key}`).toBe(true);
      const kinds = c.portal.steps.map((s) => s.kind);
      expect(kinds, `${c.code} review`).toContain('review');
      expect(kinds.lastIndexOf('review'), c.code).toBeLessThan(kinds.indexOf('finalSubmit'));
      expect(new Set(c.portal.steps.map((s) => s.key)).size, `${c.code} step keys`).toBe(c.portal.steps.length);
    }
  });

  it.each(CODES)('%s meets the step kinds in the order the filler flow does', (code) => {
    const kinds = getOffered(code).portal.steps.map((s) => s.kind as string);
    const positions = SOURCES[code].stepChain.map((k) => kinds.indexOf(k));
    expect(positions.every((p) => p >= 0), `${code} has ${SOURCES[code].stepChain.join(', ')}`).toBe(true);
    expect(positions).toEqual([...positions].sort((x, y) => x - y));
  });

  it('cannot go live: no config has a verified field list', () => {
    for (const c of listCountries()) expect(canGoLive(c).ok, c.code).toBe(false);
    for (const c of offered) {
      expect(c.verification.fieldsVerified).toBe(false);
      expect(c.verification.verifiedAt).toBeUndefined();
      expect(c.verification.notes ?? '', `${c.code} says what is unverified`).toMatch(/Unverified: /);
    }
  });
});

/** All places a field's value goes: the main mapping and every "also". */
const placesOf = (o: OfficialMapping | undefined) => (o ? [{ page: o.page, name: o.name, order: o.order }, ...(o.also ?? [])] : []);

describe.each(CODES)('%s against its sources', (code) => {
  const c = getOffered(code);
  const src = SOURCES[code];
  const notes = c.verification.notes ?? '';

  function check(entry: SourceEntry, where: string, used: Set<string>): { page: string; order: number } | null {
    const label = `${code} ${where} "${entry.id}"`;
    if ('key' in entry) {
      const field = c.fields.find((f) => f.key === entry.key);
      expect(field, `${label}: field ${entry.key}`).toBeDefined();
      const places = placesOf(field!.official);
      const match = places.find(
        (p) =>
          (!entry.page || p.page === entry.page) &&
          (!entry.named || p.name.includes(entry.named)) &&
          !used.has(`${entry.key}|${p.page}|${p.name}`),
      );
      expect(match, `${label}: ${entry.key} has no mapping${entry.page ? ` on "${entry.page}"` : ''}${entry.named ? ` named ${entry.named}` : ''}`).toBeDefined();
      used.add(`${entry.key}|${match!.page}|${match!.name}`);
      return { page: match!.page, order: match!.order };
    }
    if ('step' in entry) {
      const step = c.portal.steps.find((s) => s.key === entry.step);
      expect(step?.label.en ?? '', `${label}: step ${entry.step} says "${entry.mention}"`).toContain(entry.mention);
    } else if ('stepKind' in entry) {
      expect(c.portal.steps.some((s) => s.kind === entry.stepKind), `${label}: a ${entry.stepKind} step`).toBe(true);
    } else if ('mailbox' in entry) {
      expect(c.portal.needsMailbox && c.portal.steps.some((s) => /agency mailbox/.test(s.label.en)), label).toBe(true);
    } else if ('declaration' in entry) {
      expect(c.declarations.find((d) => d.key === entry.declaration)?.source, label).toBe('government');
    } else if ('document' in entry) {
      expect(c.documents.find((d) => d.kind === entry.document)?.sentToGovernment, label).toBe(true);
      expect(c.portal.steps.some((s) => s.kind === 'upload'), `${label}: an upload step`).toBe(true);
    } else if ('notAsked' in entry) {
      expect(notes, `${label}: verification.notes names the gap`).toContain(entry.notAsked);
    } else {
      expect(entry.notMapped.length, label).toBeGreaterThan(10);
      expect(c.fields.find((f) => f.key === entry.id)?.official, `${label} stays unmapped`).toBeUndefined();
    }
    return null;
  }

  it('accounts for every field of the live form, on the right page and in the form’s order', () => {
    const used = new Set<string>();
    const lastOrder = new Map<string, number>();
    for (const entry of src.live) {
      const place = check(entry, 'live', used);
      if (!place) continue;
      const before = lastOrder.get(place.page) ?? -1;
      expect(place.order, `${code} live "${entry.id}" comes after the previous field on "${place.page}"`).toBeGreaterThanOrEqual(before);
      lastOrder.set(place.page, place.order);
    }
  });

  it('accounts for every field the mock target fills', () => {
    for (const entry of src.mock) check(entry, 'mock', new Set());
  });

  it('maps nothing the sources do not know', () => {
    const known = new Set([...src.live, ...src.mock].flatMap((e) => ('key' in e ? [e.key] : [])));
    for (const f of c.fields) if (f.official) expect(known.has(f.key), `${code} ${f.key} is mapped but is in no source list`).toBe(true);
  });

  it('lists the portal pages in the live order, and uses each mapped page', () => {
    expect(c.portal.pages).toEqual(src.pages);
  });

  it('shows the traveler every statement the agent will tick, word for word where the wording is recorded', () => {
    const gov = c.declarations.filter((d) => d.source === 'government');
    const recorded = gov.filter((d) => !src.unrecordedStatements.includes(d.key));
    expect(recorded.map((d) => d.text.en)).toEqual(src.statements);
    for (const key of src.unrecordedStatements) {
      const d = gov.find((x) => x.key === key);
      expect(d, `${code} ${key}`).toBeDefined();
      expect(d!.text.en, `${key} tells the traveler the wording is not recorded`).toMatch(/not yet recorded its exact words/);
      expect(notes, `${key} is a condition for verification`).toContain(key);
    }
    expect(gov).toHaveLength(src.statements.length + src.unrecordedStatements.length);
    for (const s of c.portal.steps.filter((x) => x.kind === 'declaration'))
      expect(s.label.en, `${code} ${s.key}`).toMatch(/traveler/);
  });
});

/** Without the Hebrew the registry adds, to compare with the source files. */
const english = <T>(value: T): T => JSON.parse(JSON.stringify(value, (key, v) => (key === 'he' ? undefined : v))) as T;

describe('fields', () => {
  it('shared fields are identical in every country apart from the official mapping and the ones left out', () => {
    const all = OfferedCountry.shape.fields.parse(clone(SHARED_FIELDS));
    // Tal, 2026-12-26: only what each visa application requires.
    const leftOut: Record<string, string[]> = {
      LK: ['passport.type', 'passport.issuingAuthority', 'home.line2', 'home.zip', 'homeAddress'],
      MA: ['sex', 'passport.issuingAuthority', 'home.line1', 'home.line2', 'home.city', 'home.state', 'home.zip', 'homeAddress'],
      VN: ['home.line1', 'home.line2', 'home.city', 'home.state', 'home.zip', 'home.country'],
    };
    const reworded = new Set(['LK home.line1', 'VN homeAddress']);
    const bare = (c: OfferedCountry, f: { key: string; label: unknown; hint?: unknown }) => (reworded.has(`${c.code} ${f.key}`) ? { ...f, label: null, hint: null } : f);
    for (const c of offered) {
      const expected = all.filter((f) => !leftOut[c.code]?.includes(f.key)).map((f) => bare(c, f));
      const shared = c.fields.filter((f) => f.scope === 'shared').map(({ official: _o, ...rest }) => bare(c, rest));
      expect(english(shared), c.code).toEqual(expected);
      expect(c.fields.slice(0, shared.length).every((f) => f.scope === 'shared'), `${c.code} shared first`).toBe(true);
    }
    expect([...SHARED_FIELD_KEYS]).toEqual(
      expect.arrayContaining([
        'surname',
        'givenNames',
        'dateOfBirth',
        'sex',
        'nationality',
        'passport.number',
        'passport.issueDate',
        'passport.expiryDate',
        'passport.issuingAuthority',
        'email',
        'mobile',
        'home.line1',
        'home.city',
        'home.country',
        'homeAddress',
      ]),
    );
  });

  it('Morocco still asks for the country of residence, the issuing country and the place of birth', () => {
    const required = getOffered('MA').fields.filter((f) => f.required).map((f) => f.key);
    expect(required).toEqual(expect.arrayContaining(['home.country', 'passport.issuingCountry', 'placeOfBirth']));
  });

  it('never asks the occupation or a question with one possible answer: we fill those in', () => {
    const derived = (code: string) => getOffered(code).fields.filter((f) => f.derived).map((f) => [f.key, f.derived]);
    const age = ['occupation', { kind: 'occupationByAge' }];
    const tourism = ['trip.purpose', { kind: 'constant', value: 'tourism' }];
    expect(derived('LK')).toEqual([]);
    expect(derived('MA')).toEqual([age, tourism]);
    expect(derived('VN')).toEqual([age, tourism]);
    for (const c of offered) {
      const asked = publicProjection(c).fields.map((f) => f.key);
      expect(asked, c.code).not.toContain('occupation');
      for (const f of c.fields.filter((x) => x.derived)) expect(asked, `${c.code} ${f.key}`).not.toContain(f.key);
    }
    const bad = clone(getOffered('MA')) as { fields: Array<{ key: string; required: boolean }> };
    bad.fields.find((f) => f.key === 'occupation')!.required = true;
    expect(() => parseCountry(bad)).toThrow(/cannot be required/);
  });

  it('Morocco trip details are the email and the two dates', () => {
    expect(publicProjection(getOffered('MA')).fields.filter((f) => f.level === 'trip').map((f) => f.key)).toEqual(['email', 'trip.arrivalDate', 'trip.departureDate']);
  });

  it('no country field reuses a shared key', () => {
    const sharedKeys = new Set<string>(SHARED_FIELD_KEYS);
    for (const c of offered)
      for (const f of c.fields.filter((x) => x.scope === 'country')) expect(sharedKeys.has(f.key), `${c.code} ${f.key}`).toBe(false);
  });

  it('every select with a value map covers all of its options, and nothing else', () => {
    let checked = 0;
    for (const c of offered)
      for (const f of c.fields) {
        if (f.type !== 'select' || f.official?.transform !== 'map') continue;
        checked++;
        expect(Object.keys(f.official.map ?? {}).sort(), `${c.code} ${f.key}`).toEqual(f.options!.map((o) => o.value).sort());
      }
    expect(checked).toBeGreaterThan(8);
  });

  it('every boolean with a value map covers true and false', () => {
    for (const c of offered)
      for (const f of c.fields)
        if (f.type === 'boolean' && f.official?.transform === 'map')
          expect(Object.keys(f.official.map ?? {}).sort(), `${c.code} ${f.key}`).toEqual(['false', 'true']);
  });

  it('a map is present exactly when the transform is "map"', () => {
    for (const c of offered)
      for (const f of c.fields) if (f.official) expect(Boolean(f.official.map), `${c.code} ${f.key}`).toBe(f.official.transform === 'map');
  });

  it('dates go to each portal in its own format', () => {
    const formats = (code: string) =>
      new Set(
        getOffered(code)
          .fields.filter((f) => f.type === 'date' && f.official)
          .map((f) => f.official!.transform),
      );
    expect([...formats('LK')]).toEqual(['dateMDY']);
    expect([...formats('MA')]).toEqual(['dateDMYSlash']);
    expect([...formats('VN')]).toEqual(['dateDMYSlash']);
  });

  it('main mappings do not collide within a page', () => {
    for (const c of offered) {
      const seen = new Set<string>();
      for (const f of c.fields) {
        if (!f.official) continue;
        const slot = `${f.official.page}#${f.official.order}`;
        expect(seen.has(slot), `${c.code} ${f.key} at ${slot}`).toBe(false);
        seen.add(slot);
      }
    }
  });

  it('uses only rule names listed in rules.ts, and rule params name real fields', () => {
    const known = new Set(Object.keys(KNOWN_RULES));
    for (const c of offered)
      for (const f of c.fields)
        for (const r of f.rules) {
          expect(known.has(r.name), `${c.code} ${f.key} ${r.name}`).toBe(true);
          const other = r.params?.field;
          if (other !== undefined) expect(c.fields.some((x) => x.key === other), `${c.code} ${f.key} ${r.name} -> ${String(other)}`).toBe(true);
        }
  });

  it('marks health, immigration-status, religion, third-party and passport-grade answers sensitive', () => {
    // The only answers allowed to appear outside encrypted storage. Everything else must be sensitive.
    const MAY_BE_PLAIN = new Set([
      ...['givenNames', 'surname', 'sex', 'nationality', 'passport.type', 'email', 'mobile', 'phone', 'title', 'occupation'],
      ...['trip.arrivalDate', 'trip.departureDate', 'trip.validFrom', 'trip.validTo', 'trip.purpose', 'trip.last14DaysCountry'],
      ...['trip.departureCity', 'trip.airline', 'trip.flightNumber', 'trip.flightNumbers', 'trip.entryPoint', 'trip.entryPort', 'trip.exitPort'],
      ...['trip.addressInSriLanka', 'trip.addressInMorocco', 'trip.addressInVietnam', 'trip.province', 'trip.intendedExpensesUsd'],
    ]);
    for (const c of offered)
      for (const f of c.fields) if (!f.sensitive) expect(MAY_BE_PLAIN.has(f.key), `${c.code} ${f.key} must be sensitive`).toBe(true);
    const sensitive = (code: string, key: string) => getOffered(code).fields.find((f) => f.key === key)?.sensitive;
    for (const key of ['covidVaccinated', 'visaQuestions.hasResidenceVisa', 'visaQuestions.inSriLankaNow', 'visaQuestions.hasMultipleEntryVisa'])
      expect(sensitive('LK', key), key).toBe(true);
    for (const key of ['religion', 'emergencyContact.fullName', 'emergencyContact.address', 'emergencyContact.phone', 'emergencyContact.relationship'])
      expect(sensitive('VN', key), key).toBe(true);
  });

  it('marks religion and health answers special-category, with the government as the reason (Tal, 2026-11-30)', () => {
    const special = (code: string) => getOffered(code).fields.filter((f) => f.specialCategory).map((f) => [f.key, f.specialCategory!.category]);
    expect(special('VN')).toEqual([['religion', 'religion']]);
    expect(special('LK')).toEqual([['covidVaccinated', 'health']]);
    expect(special('MA')).toEqual([]);
    for (const c of offered) for (const f of c.fields) if (f.specialCategory) {
      expect(f.sensitive, `${c.code} ${f.key}`).toBe(true);
      expect(f.specialCategory.reason).toBe('required_by_destination_government');
    }
    // The browser needs the marker to show the consent notice before the field.
    expect(publicProjection(getOffered('VN')).fields.find((f) => f.key === 'religion')?.specialCategory).toEqual({ category: 'religion', reason: 'required_by_destination_government', officialOptional: false });
    // Additive schema rule: a special-category field that is not sensitive is refused.
    const bad = clone(getOffered('VN')) as { fields: Array<{ key: string; sensitive: boolean }> };
    bad.fields.find((f) => f.key === 'religion')!.sensitive = false;
    expect(() => parseCountry(bad)).toThrow(/must be sensitive/);
  });

  it('Vietnam allows 90 days counting the entry day, as the filler counts', () => {
    const rule = getOffered('VN').fields.find((f) => f.key === 'trip.validTo')!.rules.find((r) => r.name === 'maxDaysAfter');
    expect(rule?.params).toEqual({ days: 89, on: 'arrival' });
  });

  it('Sri Lanka offers a title for a boy', () => {
    const title = getOffered('LK').fields.find((f) => f.key === 'title')!;
    expect(title.options!.map((o) => o.value)).toContain('MASTER');
  });
});

describe('declarations and documents', () => {
  it('every country carries the same service declarations, worded once, including the agency mailbox', () => {
    for (const c of offered) {
      const service = c.declarations.filter((d) => d.source === 'service');
      expect(service.map((d) => d.key)).toEqual([...SERVICE_DECLARATION_KEYS]);
      expect(new Set(c.declarations.map((d) => d.key)).size, `${c.code} declaration keys`).toBe(c.declarations.length);
      expect(service.find((d) => d.key === 'agencyMailbox')?.text.en).toMatch(/email address that you manage/);
    }
    const a = serviceDeclarations('X');
    const b = serviceDeclarations('Y');
    for (const [i, d] of a.entries()) expect(d.text.en.replaceAll('X', 'Y')).toBe(b[i]!.text.en);
    expect(a.map((d) => d.text.en).join(' ')).toMatch(/private company and not a government site/);
  });

  it('promises no retention period or data feature in page text', () => {
    for (const c of offered) {
      const text = JSON.stringify([c.content.faqs, c.content.summary]);
      expect(text, c.code).not.toMatch(/after your trip|at any time|\d+ days after/i);
      expect(text, c.code).toMatch(/privacy page/);
    }
  });

  it('collects the passport page everywhere, and sends uploads only where the portal asks', () => {
    for (const c of offered) expect(c.documents.some((d) => d.kind === 'passportPage' && d.required), c.code).toBe(true);
    expect(getOffered('LK').documents.every((d) => !d.sentToGovernment)).toBe(true);
    const maDocs = getOffered('MA').documents;
    expect(maDocs.find((d) => d.kind === 'photo')).toMatchObject({ sentToGovernment: true, convertTo: 'jpeg', maxOutputBytes: 1048576 });
    expect(maDocs.find((d) => d.kind === 'passportPage')).toMatchObject({ sentToGovernment: true, convertTo: 'pdf', maxOutputBytes: 1048576 });
  });
});

describe('registry', () => {
  it('finds countries by code and slug and returns frozen configs', () => {
    expect(getCountry('lk')?.code).toBe('LK');
    expect(getCountryBySlug('sri-lanka')?.code).toBe('LK');
    expect(getCountryBySlug('morocco')?.code).toBe('MA');
    expect(getCountry('XX')).toBeUndefined();
    expect(getCountryBySlug('nowhere')).toBeUndefined();
    const c = getOffered('MA');
    expect(Object.isFrozen(c)).toBe(true);
    expect(Object.isFrozen(c.portal.steps[0])).toBe(true);
    expect(Object.isFrozen(c.fields[0]!.label)).toBe(true);
    expect(() => {
      (c.fees.service as { amount: number }).amount = 1;
    }).toThrow(TypeError);
  });

  it('getOffered throws for coming-soon and unknown countries', () => {
    expect(() => getOffered('TZ')).toThrow(/coming soon/);
    expect(() => getOffered('IN')).toThrow(/coming soon/);
    expect(() => getOffered('XX')).toThrow(/Unknown country/);
    expect(getOffered('VN').availability).toBe('offered');
  });

  it('serves exact versions: the latest is the one getCountry returns, an unknown version is undefined', () => {
    for (const c of listCountries()) {
      expect(getCountryVersion(c.code, c.version)).toBe(c);
      expect(getCountryVersion(c.code.toLowerCase(), c.version)).toBe(c);
      expect(getCountryVersion(c.code, c.version + 1)).toBeUndefined();
      const versions = listCountryVersions().filter((v) => v.code === c.code).map((v) => v.version);
      expect(Math.max(...versions), `${c.code} latest`).toBe(c.version);
    }
    expect(getCountryVersion('XX', 1)).toBeUndefined();
    expect(Object.isFrozen(listCountryVersions())).toBe(true);
  });

  it('names the arrival and exit date fields of every offered country', () => {
    expect(tripDateKeys(getOffered('LK'))).toEqual({ arrival: 'trip.arrivalDate', exit: 'trip.departureDate' });
    expect(tripDateKeys(getOffered('MA'))).toEqual({ arrival: 'trip.arrivalDate', exit: 'trip.departureDate' });
    expect(tripDateKeys(getOffered('VN'))).toEqual({ arrival: 'trip.validFrom', exit: 'trip.validTo' });
    for (const c of offered) {
      const keys = tripDateKeys(c);
      for (const k of [keys.arrival, keys.exit]) expect(c.fields.find((f) => f.key === k)?.required, `${c.code} ${k}`).toBe(true);
    }
  });
});

describe('public projection', () => {
  it.each(listCountries().map((c) => ({ code: c.code, c })))('$code has no official mapping, portal, notes or templates', ({ c }) => {
    const pub = publicProjection(c);
    const keys = allKeys(pub);
    for (const forbidden of ['official', 'portal', 'steps', 'pages', 'also', 'notes', 'infoRequestTemplates', 'needsMailbox', 'termsCheckedAt', 'filingUnit'])
      expect(keys.has(forbidden), forbidden).toBe(false);
    expect(pub.officialUrl).toBe(c.availability === 'offered' ? c.portal.officialUrl : c.officialUrl);
    const json = JSON.stringify(pub);
    if (c.availability === 'offered') {
      for (const s of c.portal.steps) expect(json.includes(s.label.en), `step "${s.key}"`).toBe(false);
      if (c.verification.notes) expect(json.includes(c.verification.notes.slice(0, 60))).toBe(false);
    }
  });

  it('is an allow-list: keys the projection does not know never come out, at any level', () => {
    const dirty = clone(getOffered('MA')) as unknown as Record<string, any>;
    dirty.agentNotes = 'LEAK-1';
    dirty.documents[0].portalSelector = 'LEAK-2';
    dirty.documents[0].photo.internal = 'LEAK-3';
    dirty.declarations[0].portalCheckbox = 'LEAK-4';
    dirty.declarations[0].text.internal = 'LEAK-5';
    dirty.products[0].portalCode = 'LEAK-6';
    dirty.fields[0].officialAlt = 'LEAK-7';
    dirty.fields.find((f: { key: string }) => f.key === 'passport.type').options[0].official = 'LEAK-8';
    dirty.fields[0].rules[0].internal = 'LEAK-9';
    dirty.content.agentScript = 'LEAK-10';
    dirty.content.faqs[0].internal = 'LEAK-11';
    dirty.fees.internalMargin = 'LEAK-12';
    dirty.fees.service.costBasis = 'LEAK-13';
    dirty.fees.government[0].agentCard = 'LEAK-14';
    dirty.timing.internal = 'LEAK-15';
    dirty.verification.reviewer = 'LEAK-16';
    const json = JSON.stringify(publicProjection(dirty as unknown as OfferedCountry));
    expect(json).not.toMatch(/LEAK-\d+/);
    const soon = clone(getCountry('IN')) as unknown as Record<string, any>;
    soon.agentNotes = 'LEAK-17';
    soon.content.internal = 'LEAK-18';
    expect(JSON.stringify(publicProjection(soon as unknown as ComingSoonCountry))).not.toMatch(/LEAK-\d+/);
  });

  it('closed list: every schema key is marked public or private', () => {
    const shapeKeys = (schema: unknown): string[] => Object.keys((schema as { shape: Record<string, unknown> }).shape).sort();
    const inner = (schema: unknown): any => {
      let s = schema as any;
      while (s && !s.shape) s = typeof s.unwrap === 'function' ? s.unwrap() : (s.element ?? s.def?.innerType);
      return s;
    };
    const listed = (level: keyof typeof PUBLIC_KEYS): string[] =>
      [...PUBLIC_KEYS[level], ...((PRIVATE_KEYS as Record<string, readonly string[]>)[level] ?? [])].sort();
    const levels: Array<[keyof typeof PUBLIC_KEYS, unknown]> = [
      ['offered', OfferedCountry],
      ['comingSoon', ComingSoonCountry],
      ['content', Content],
      ['faq', Faq],
      ['text', LocalizedText],
      ['product', Product],
      ['fees', Fees],
      ['serviceFee', Fees.shape.service],
      ['governmentFee', GovernmentFee],
      ['childFee', inner(GovernmentFee.shape.child)],
      ['ageBand', inner(GovernmentFee.shape.ageBands)],
      ['childPricing', inner(GovernmentFee.shape.childPricing)],
      ['governmentProcessing', inner(Product.shape.governmentProcessing)],
      ['timing', Timing],
      ['field', Field],
      ['when', inner(Field.shape.when)],
      ['specialCategory', inner(Field.shape.specialCategory)],
      ['option', inner(Field.shape.options)],
      ['rule', Rule],
      ['document', DocumentSpec],
      ['photo', inner(DocumentSpec.shape.photo)],
      ['declaration', Declaration],
      ['verification', Verification],
      ['portal', Portal],
    ];
    expect(levels.map(([l]) => l).sort()).toEqual(Object.keys(PUBLIC_KEYS).sort());
    for (const [level, schema] of levels) expect(listed(level), `schema keys of "${level}"`).toEqual(shapeKeys(schema));
  });

  it('keeps what the traveler site needs', () => {
    const c = getOffered('LK');
    const pub = publicProjection(c);
    expect(pub.fields).toEqual(c.fields.map(({ official: _o, ...rest }) => rest));
    expect(pub.fees).toEqual(c.fees);
    expect(pub.timing).toEqual(c.timing);
    expect(pub.products).toEqual(c.products);
    expect(pub.documents).toEqual(c.documents);
    expect(pub.declarations).toEqual(c.declarations);
    expect(pub.content.faqs).toEqual(c.content.faqs);
    expect(pub.maxPerFiling).toBe(10);
    expect(pub.verification).toEqual({ fieldsVerified: false, eligibilityCheckedAt: '2026-11-27' });
    expect(publicProjection(getOffered('VN')).maxPerFiling).toBeUndefined();
    expect(publicProjection(getOffered('MA')).maxPerFiling).toBe(10);
  });

  it('does not change or share memory with the frozen config', () => {
    const c = getOffered('MA');
    const before = configHash(c);
    const pub = publicProjection(c);
    pub.fields[0]!.label.en = 'changed';
    pub.fields[0]!.rules.push({ name: 'x' });
    expect(c.fields[0]!.label.en).not.toBe('changed');
    expect(configHash(c)).toBe(before);
  });
});

describe('entry points', () => {
  it('@evisa/countries/public is types only: importing it runs no code and loads no config', async () => {
    const mod = await import('./public');
    expect(Object.keys(mod)).toEqual([]);
    const source = readFileSync(new URL('./public.ts', import.meta.url), 'utf8');
    for (const line of source.split('\n').filter((l) => /^\s*(import|export)\b/.test(l)))
      expect(line, 'only type exports').toMatch(/^export type /);
    const projection = readFileSync(new URL('./projection.ts', import.meta.url), 'utf8');
    expect(projection.match(/^import .*$/gm)).toEqual(["import type { ComingSoonCountry, CountryConfig, Field, OfferedCountry } from './schema';"]);
  });

  it('package exports are a closed list: raw config files cannot be imported from outside', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { exports: Record<string, string> };
    expect(pkg.exports).toEqual({ '.': './src/index.ts', './public': './src/public.ts', './schema': './src/schema.ts' });
  });

  it('the schema module depends on zod alone', () => {
    const schema = readFileSync(new URL('./schema.ts', import.meta.url), 'utf8');
    expect(schema.match(/^import .*$/gm)).toEqual(["import { z } from 'zod';"]);
  });
});

describe('config hash', () => {
  it('is a stable sha256 that ignores key order and sees every value', () => {
    expect(configHash({ a: 1, b: [1, { d: 2, c: 3 }] })).toBe(configHash({ b: [1, { c: 3, d: 2 }], a: 1 }));
    expect(configHash({ a: 1 })).toMatch(/^[0-9a-f]{64}$/);
    expect(configHash({ a: [1, 2] })).not.toBe(configHash({ a: [2, 1] }));
    expect(canonicalJson({ b: 1, a: undefined, c: null })).toBe('{"b":1,"c":null}');
    const c = clone(getOffered('LK')) as { fees: { service: { amount: number } } };
    c.fees.service.amount += 1;
    expect(configHash(c)).not.toBe(configHash(getOffered('LK')));
  });

  it('guard: every version the registry holds keeps its published hash, and no published version is lost', () => {
    const entries = published as { code: string; version: number; hash: string }[];
    for (const c of listCountryVersions()) {
      const entry = entries.find((e) => e.code === c.code && e.version === c.version);
      expect(
        entry,
        `${c.code} v${c.version} is not in src/published.json. Run: pnpm --filter @evisa/countries publish-hashes`,
      ).toBeDefined();
      expect(
        configHash(c),
        `${c.code} changed but is still v${c.version}. Move the old file to src/configs/history/, bump "version", then run: pnpm --filter @evisa/countries publish-hashes`,
      ).toBe(entry!.hash);
    }
    const seen = new Set<string>();
    for (const e of entries) {
      expect(seen.has(`${e.code}@${e.version}`), `duplicate entry ${e.code} v${e.version}`).toBe(false);
      seen.add(`${e.code}@${e.version}`);
      expect(
        getCountryVersion(e.code, e.version),
        `${e.code} v${e.version} was published but its config is gone. Restore it under src/configs/history/`,
      ).toBeDefined();
    }
  });
});

describe('government tracks and child bands (pricing, Tal 2026-12-01)', () => {
  it('Morocco: express is the urgent track of the standard eVisa; LK and VN have no urgent track', () => {
    const m = getOffered('MA');
    expect(selectableProducts(m.products).map((p) => p.code)).toEqual(['evisa-standard']);
    expect(urgentProductOf(m.products, 'evisa-standard')?.code).toBe('evisa-express');
    expect(urgentProductOf(m.products, 'evisa-express')?.code).toBe('evisa-express');
    expect(standardProductOf(m.products, 'evisa-express')?.code).toBe('evisa-standard');
    expect(isUrgentTrack(m.products.find((p) => p.code === 'evisa-express'))).toBe(true);
    for (const code of ['LK', 'VN']) {
      const c = getOffered(code);
      expect(c.products.some((p) => p.urgentProduct || p.track === 'urgent'), code).toBe(false);
      expect(selectableProducts(c.products)).toEqual(c.products);
    }
    // The paid-under MA v1 stays as published: both products, no track.
    const v1 = getCountryVersion('MA', 1);
    expect(v1?.availability === 'offered' && v1.products.every((p) => p.track === undefined)).toBe(true);
  });

  it('refuses a broken urgent link', () => {
    const base = () => clone(ma) as any;
    const a = base();
    a.products[0].urgentProduct = 'nope';
    expect(() => parseCountry(a)).toThrow(/urgentProduct nope must be another product with track "urgent"/);
    const b = base();
    delete b.products[0].urgentProduct;
    expect(() => parseCountry(b)).toThrow(/must be the urgentProduct of exactly one standard product/);
    const c = base();
    c.products[1].nationalities = ['USA'];
    c.fees.government.push({ ...c.fees.government[1], nationality: 'USA' });
    expect(() => parseCountry(c)).toThrow(/same nationalities/);
    const d = base();
    d.products[0].track = 'urgent';
    expect(() => parseCountry(d)).toThrow(/At least one standard product|cannot name another urgent product/);
  });

  it('age bands: youngest band that fits wins, on completed years; old `child` reads as one band', () => {
    const fee = { ageBands: [{ underAge: 12, amount: 1000 }, { underAge: 2, amount: 0 }] };
    expect(governmentAgeBands(fee).map((b) => b.underAge)).toEqual([2, 12]);
    expect(governmentAgeBandFor(fee, 1)?.underAge).toBe(2);
    expect(governmentAgeBandFor(fee, 2)?.underAge).toBe(12);
    expect(governmentAgeBandFor(fee, 11)?.underAge).toBe(12);
    expect(governmentAgeBandFor(fee, 12)).toBeUndefined();
    expect(governmentAgeBandFor(fee, null)).toBeUndefined();
    expect(governmentAgeBands({ child: { underAge: 12, amount: 5 } })).toEqual([{ underAge: 12, amount: 5 }]);
    expect(getOffered('LK').fees.government[0]!.ageBands).toEqual([{ underAge: 12, amount: 0 }]);
    expect(getOffered('MA').fees.government.every((g) => !g.ageBands)).toBe(true);
  });

  it('refuses bad bands', () => {
    const base = () => clone(vn) as any;
    const a = base();
    a.fees.government[0].ageBands = [{ underAge: 12, amount: 1000 }, { underAge: 12, amount: 0 }];
    expect(() => parseCountry(a)).toThrow(/Duplicate underAge/);
    const b = base();
    b.fees.government[0].ageBands = [{ underAge: 12, amount: 999999 }];
    expect(() => parseCountry(b)).toThrow(/costs more than the adult fee/);
    const c = base();
    c.fees.government[0].ageBands = [{ underAge: 12, amount: 0 }];
    c.fees.government[0].child = { underAge: 12, amount: 0 };
    expect(() => parseCountry(c)).toThrow(/not both/);
    const d = base();
    d.fees.government[0].per = 'filing';
    d.fees.government[0].ageBands = [{ underAge: 12, amount: 0 }];
    expect(() => parseCountry(d)).toThrow(/per-traveler fee/);
    const e = base();
    e.fees.government[0].ageBands = [{ underAge: 30, amount: 0 }];
    expect(() => parseCountry(e)).toThrow(/ageBands/);
  });

  it('the public projection carries tracks and bands (the site shows them)', () => {
    const m = publicProjection(getOffered('MA'));
    expect(m.products.map((p) => [p.code, p.track, p.urgentProduct])).toEqual([['evisa-standard', 'standard', 'evisa-express'], ['evisa-express', 'urgent', undefined]]);
    expect(publicProjection(getOffered('LK')).fees.government[0]!.ageBands).toEqual([{ underAge: 12, amount: 0 }]);
  });
});

describe('government stated processing time and researched child prices (Tal 2026-12-01, round 3)', () => {
  const official = /^https:\/\/(www\.)?(acces-maroc\.ma|immigration\.gov\.lk|eta\.gov\.lk|e-services\.mps\.gov\.vn|en\.baochinhphu\.vn|english\.luatvietnam\.vn)\//;

  it('Morocco: the government states 72 working hours standard and 24 express, from its conditions of use', () => {
    const m = getOffered('MA');
    const by = (code: string) => m.products.find((p) => p.code === code)!.governmentProcessing;
    expect([by('evisa-standard')?.amount, by('evisa-standard')?.unit]).toEqual([72, 'workingHours']);
    expect([by('evisa-express')?.amount, by('evisa-express')?.unit]).toEqual([24, 'workingHours']);
    expect(by('evisa-express')?.sourceUrl).toMatch(/acces-maroc\.ma\/assets\/docs\/Conditions/);
    // Our filing promise is separate and unchanged.
    expect(m.timing.filingPromiseHours).toBe(16);
    // No day counts in product names.
    for (const p of m.products) expect(p.name.en).not.toMatch(/\d+\s*(hour|day|business)/i);
  });

  it('every stated time and every child finding names an official source and the day it was read', () => {
    for (const code of ['MA', 'LK', 'VN']) {
      const c = getOffered(code);
      for (const p of c.products) if (p.governmentProcessing) expect(p.governmentProcessing.sourceUrl, `${code} ${p.code}`).toMatch(official);
      for (const g of c.fees.government) {
        expect(g.childPricing, `${code} ${g.product} childPricing`).toBeDefined();
        expect(g.childPricing!.sourceUrl).toMatch(official);
        expect(g.childPricing!.checkedAt).toBe('2026-12-01');
        expect(g.sourceUrl && g.checkedAt, `${code} ${g.product} adult source`).toBeTruthy();
      }
      expect(c.verification.fieldsVerified, code).toBe(false);
    }
  });

  it('child prices: LK under 12 free; VN multiple-entry under 14 USD 25, single none; MA not stated', () => {
    const lk = getOffered('LK').fees.government[0]!;
    expect([lk.amount, lk.ageBands, lk.childPricing?.finding]).toEqual([0, [{ underAge: 12, amount: 0 }], 'bands']);
    const vn = getOffered('VN').fees.government;
    const single = vn.find((g) => g.product === 'evisa-single')!;
    const multiple = vn.find((g) => g.product === 'evisa-multiple')!;
    expect([single.amount, single.ageBands, single.childPricing?.finding]).toEqual([2500, undefined, 'none']);
    expect([multiple.amount, multiple.ageBands, multiple.childPricing?.finding]).toEqual([5000, [{ underAge: 14, amount: 2500 }], 'bands']);
    for (const g of getOffered('MA').fees.government) expect([g.ageBands, g.childPricing?.finding]).toEqual([undefined, 'notStated']);
    expect(getOffered('VN').products.every((p) => p.governmentProcessing?.amount === 3 && p.governmentProcessing.unit === 'workingDays')).toBe(true);
    expect(getOffered('LK').products.every((p) => !p.governmentProcessing)).toBe(true);
  });

  it('refuses a child finding that does not match the bands', () => {
    const a = clone(vn) as any;
    a.fees.government[0].childPricing = { finding: 'bands', sourceUrl: 'https://example.org/x', checkedAt: '2026-12-01' };
    expect(() => parseCountry(a)).toThrow(/does not match the fee's age bands/);
    const b = clone(vn) as any;
    b.fees.government[1].childPricing.finding = 'none';
    expect(() => parseCountry(b)).toThrow(/does not match the fee's age bands/);
  });

  it('the public projection carries the stated time and the child finding', () => {
    const m = publicProjection(getOffered('MA'));
    expect(m.products.map((p) => p.governmentProcessing?.amount)).toEqual([72, 24]);
    expect(m.fees.government[0]!.childPricing?.finding).toBe('notStated');
  });
});
