import { describe, expect, it } from 'vitest';
import { inConfig } from './configs/in';
import { lk } from './configs/lk';
import { ma } from './configs/ma';
import { TZ_OFFICIAL_URL_IS_PLACEHOLDER, tz } from './configs/tz';
import { vn } from './configs/vn';
import {
  canGoLive,
  canonicalJson,
  configHash,
  CountryConfig,
  getCountry,
  getCountryBySlug,
  getOffered,
  HAND_STEP_KINDS,
  listCountries,
  OfferedCountry,
  parseCountry,
  publicProjection,
  tripDateKeys,
} from './index';
import published from './published.json';
import { KNOWN_RULES } from './rules';
import { SERVICE_DECLARATION_KEYS, serviceDeclarations } from './service-declarations';
import { SHARED_FIELD_KEYS, SHARED_FIELDS } from './shared-fields';

const offered = listCountries().filter((c) => c.availability === 'offered');
const clone = <T>(v: T): T => structuredClone(v);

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

  it('files in the unit each portal uses', () => {
    expect(getOffered('LK').portal).toMatchObject({ filingUnit: 'group', maxGroup: 10 });
    expect(getOffered('MA').portal).toMatchObject({ filingUnit: 'family', needsMailbox: true });
    expect(getOffered('VN').portal.filingUnit).toBe('person');
  });

  it('keeps the two fee types separate, with a placeholder service fee in ILS', () => {
    for (const c of offered) {
      expect(c.fees.service).toMatchObject({ currency: 'ILS', placeholder: true });
      expect(Number.isInteger(c.fees.service.amount)).toBe(true);
      expect(c.fees.government.length).toBeGreaterThan(0);
    }
    expect(getOffered('LK').fees.government).toEqual([
      expect.objectContaining({ nationality: 'ISR', amount: 0, currency: 'USD', checkedAt: '2026-11-27' }),
    ]);
    expect(getOffered('MA').fees.government.map((g) => [g.product, g.amount, g.currency])).toEqual([
      ['evisa-standard', 77000, 'MAD'],
      ['evisa-express', 110000, 'MAD'],
    ]);
    expect(getOffered('VN').fees.government.map((g) => [g.product, g.amount, g.currency])).toEqual([
      ['evisa-single', 2500, 'USD'],
      ['evisa-multiple', 5000, 'USD'],
    ]);
  });

  it('marks the Tanzania link as a placeholder and never as a real host', () => {
    expect(TZ_OFFICIAL_URL_IS_PLACEHOLDER).toBe(true);
    expect(new URL(tz.officialUrl).hostname.endsWith('.invalid')).toBe(true);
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
    for (const [i, step] of source.portal.steps.entries()) {
      if (!hand.has(step.kind)) continue;
      const bad = clone(source);
      bad.portal.steps[i]!.byHand = false;
      expect(OfferedCountry.safeParse(bad).success, `${source.code} step ${step.key}`).toBe(false);
    }
  });

  it.each([lk, ma, vn])('rejects $code without a finalSubmit step', (source) => {
    const bad = clone(source);
    bad.portal.steps = bad.portal.steps.filter((s) => s.kind !== 'finalSubmit');
    const result = OfferedCountry.safeParse(bad);
    expect(result.success).toBe(false);
    expect(result.error?.issues.some((i) => /finalSubmit/.test(i.message))).toBe(true);
    expect(() => parseCountry(bad)).toThrow(/finalSubmit/);
  });

  it('has every hand step by hand, and CAPTCHA, review, final submit and payment in every portal', () => {
    const hand = new Set<string>(HAND_STEP_KINDS);
    for (const c of offered) {
      for (const s of c.portal.steps) if (hand.has(s.kind)) expect(s.byHand, `${c.code} ${s.key}`).toBe(true);
      const kinds = c.portal.steps.map((s) => s.kind);
      for (const k of ['captcha', 'review', 'finalSubmit', 'payment']) expect(kinds, `${c.code} ${k}`).toContain(k);
      expect(kinds.indexOf('review'), c.code).toBeLessThan(kinds.indexOf('finalSubmit'));
      expect(new Set(c.portal.steps.map((s) => s.key)).size, `${c.code} step keys`).toBe(c.portal.steps.length);
    }
    const maKinds = getOffered('MA').portal.steps.map((s) => s.kind);
    expect(maKinds).toEqual(expect.arrayContaining(['terms', 'emailLink', 'otp', 'declaration', 'upload']));
    expect(maKinds.indexOf('emailLink')).toBeLessThan(maKinds.indexOf('otp'));
    expect(maKinds.indexOf('finalSubmit')).toBeLessThan(maKinds.indexOf('payment'));
  });

  it('cannot go live: no config has a verified field list', () => {
    for (const c of listCountries()) {
      const verdict = canGoLive(c);
      expect(verdict.ok, c.code).toBe(false);
    }
    for (const c of offered) {
      expect(c.verification.fieldsVerified).toBe(false);
      expect(c.verification.notes?.length ?? 0, `${c.code} says what is unverified`).toBeGreaterThan(100);
    }
  });
});

describe('fields', () => {
  it('shared fields are identical in every country apart from the official mapping', () => {
    const expected = OfferedCountry.shape.fields.parse(clone(SHARED_FIELDS));
    for (const c of offered) {
      const shared = c.fields.filter((f) => f.scope === 'shared').map(({ official: _o, ...rest }) => rest);
      expect(shared, c.code).toEqual(expected);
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

  it('official mappings do not collide within a page', () => {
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

  it('maps every value the fillers fill, except the traveler email (the agency mailbox is typed instead)', () => {
    const mapped = (code: string) => new Set(getOffered(code).fields.filter((f) => f.official).map((f) => f.key));
    const expectMapped = (code: string, keys: string[]) => {
      const have = mapped(code);
      for (const k of keys) expect(have.has(k), `${code} ${k}`).toBe(true);
      expect(have.has('email'), `${code} email`).toBe(false);
    };
    expectMapped('LK', [
      ...['title', 'surname', 'givenNames', 'dateOfBirth', 'sex', 'nationality', 'countryOfBirth', 'occupation', 'mobile', 'phone'],
      ...['passport.number', 'passport.issueDate', 'passport.expiryDate'],
      ...['home.line1', 'home.line2', 'home.city', 'home.state', 'home.zip', 'home.country'],
      ...['trip.purpose', 'trip.arrivalDate', 'trip.addressInSriLanka', 'trip.last14DaysCountry'],
      ...['trip.departureCity', 'trip.airline', 'trip.flightNumber'],
      ...['visaQuestions.hasResidenceVisa', 'visaQuestions.inSriLankaNow', 'visaQuestions.hasMultipleEntryVisa'],
    ]);
    expectMapped('MA', [
      ...['surname', 'givenNames', 'dateOfBirth', 'placeOfBirth', 'sex', 'nationality', 'home.country', 'occupation', 'mobile'],
      ...['passport.type', 'passport.number', 'passport.issuingAuthority', 'passport.issueDate', 'passport.expiryDate'],
      ...['trip.purpose', 'trip.arrivalDate', 'trip.departureDate', 'trip.addressInMorocco'],
    ]);
    expectMapped('VN', [
      ...['surname', 'givenNames', 'sex', 'dateOfBirth', 'placeOfBirth', 'nationality', 'religion', 'occupation', 'mobile', 'homeAddress'],
      ...['company.name', 'company.position', 'company.address', 'company.phone'],
      ...['emergencyContact.fullName', 'emergencyContact.relationship', 'emergencyContact.phone', 'emergencyContact.address'],
      ...['passport.type', 'passport.number', 'passport.issuingAuthority', 'passport.issueDate', 'passport.expiryDate'],
      ...['trip.purpose', 'trip.validFrom', 'trip.validTo', 'trip.entryPort', 'trip.exitPort', 'trip.addressInVietnam', 'trip.province'],
      'trip.intendedExpensesUsd',
    ]);
  });

  it('uses only rule names listed in rules.ts', () => {
    const known = new Set(Object.keys(KNOWN_RULES));
    for (const c of offered) for (const f of c.fields) for (const r of f.rules) expect(known.has(r.name), `${c.code} ${f.key} ${r.name}`).toBe(true);
  });
});

describe('declarations and documents', () => {
  it('every country carries the same five service declarations, worded once', () => {
    for (const c of offered) {
      const service = c.declarations.filter((d) => d.source === 'service');
      expect(service.map((d) => d.key)).toEqual([...SERVICE_DECLARATION_KEYS]);
      expect(new Set(c.declarations.map((d) => d.key)).size, `${c.code} declaration keys`).toBe(c.declarations.length);
    }
    const a = serviceDeclarations('X');
    const b = serviceDeclarations('Y');
    for (const [i, d] of a.entries()) expect(d.text.en.replaceAll('X', 'Y')).toBe(b[i]!.text.en);
    expect(a.map((d) => d.text.en).join(' ')).toMatch(/private company and not a government site/);
  });

  it('Morocco shows the traveler its seven travel conditions as government declarations', () => {
    const gov = getOffered('MA').declarations.filter((d) => d.source === 'government');
    expect(gov).toHaveLength(7);
    expect(getOffered('LK').declarations.filter((d) => d.source === 'government')).toHaveLength(0);
    expect(getOffered('VN').declarations.filter((d) => d.source === 'government')).toHaveLength(6);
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
    for (const forbidden of ['official', 'portal', 'steps', 'notes', 'infoRequestTemplates', 'needsMailbox', 'termsCheckedAt', 'filingUnit'])
      expect(keys.has(forbidden), forbidden).toBe(false);
    expect(pub.officialUrl).toBe(c.availability === 'offered' ? c.portal.officialUrl : c.officialUrl);
    const json = JSON.stringify(pub);
    if (c.availability === 'offered') {
      for (const s of c.portal.steps) expect(json.includes(s.label.en), `step "${s.key}"`).toBe(false);
      if ('fields' in pub) for (const f of pub.fields) expect(Object.keys(f), f.key).not.toContain('official');
      if (c.verification.notes) expect(json.includes(c.verification.notes.slice(0, 60))).toBe(false);
    }
  });

  it('keeps what the traveler site needs', () => {
    const pub = publicProjection(getOffered('LK'));
    expect(pub.fields.map((f) => f.key)).toEqual(getOffered('LK').fields.map((f) => f.key));
    expect(pub.fees).toEqual(getOffered('LK').fees);
    expect(pub.declarations).toEqual(getOffered('LK').declarations);
    expect(pub.maxTravelers).toBe(10);
    expect(pub.verification).toEqual({ fieldsVerified: false, eligibilityCheckedAt: '2026-11-27' });
    expect(publicProjection(getOffered('VN')).maxTravelers).toBeUndefined();
  });

  it('does not change or share memory with the frozen config', () => {
    const c = getOffered('MA');
    const before = configHash(c);
    const pub = publicProjection(c);
    pub.fields[0]!.label.en = 'changed';
    expect(c.fields[0]!.label.en).not.toBe('changed');
    expect(configHash(c)).toBe(before);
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

  it('guard: a published version keeps its hash; a changed config needs a version bump', () => {
    const entries = published as { code: string; version: number; hash: string }[];
    for (const c of listCountries()) {
      const entry = entries.find((e) => e.code === c.code && e.version === c.version);
      expect(
        entry,
        `${c.code} v${c.version} is not in src/published.json. Run: pnpm --filter @evisa/countries publish-hashes`,
      ).toBeDefined();
      expect(
        configHash(c),
        `${c.code} changed but is still v${c.version}. Bump "version" in its config, then run: pnpm --filter @evisa/countries publish-hashes`,
      ).toBe(entry!.hash);
    }
    const seen = new Set<string>();
    for (const e of entries) {
      expect(seen.has(`${e.code}@${e.version}`), `duplicate entry ${e.code} v${e.version}`).toBe(false);
      seen.add(`${e.code}@${e.version}`);
    }
  });
});
