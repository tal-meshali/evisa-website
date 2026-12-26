import { describe, expect, it } from 'vitest';
import { getCountryVersion, getOffered, listCountries, type OfferedCountry } from '@evisa/countries';
import { syntheticOrder } from '../test/synthetic-order';
import { AssistSheetError, buildAssistSheet, listEntries, type AssistSheet, type FilingData } from './assist-sheet';
import { PAGE_TRAITS, resolvePageLayout } from './page-layout';
import { planFilingSheets } from './plan';
import { applyTransform } from './transforms';

const filing = (code: string, travelers: number, skipOptional = false, version?: number): { config: OfferedCountry; data: FilingData } => {
  const config = version ? (getCountryVersion(code, version) as OfferedCountry) : getOffered(code);
  const data = planFilingSheets(config, syntheticOrder(config, { travelers, skipOptional }))[0]!.filingData;
  return { config, data };
};
const sheetFor = (code: string, travelers: number): AssistSheet => {
  const { config, data } = filing(code, travelers);
  return buildAssistSheet(config, data);
};
const mutable = (config: OfferedCountry): OfferedCountry => structuredClone(config) as OfferedCountry;
const entry = (sheet: AssistSheet, page: string, section: number, key: string) =>
  sheet.pages.find((p) => p.name === page)!.sections[section]!.entries.find((e) => e.key === key && !e.again)!;

describe('buildAssistSheet: pages and order', () => {
  it('pages come in the order of portal.pages, and only pages that hold a field', () => {
    for (const code of ['LK', 'MA', 'VN']) {
      const config = getOffered(code);
      const sheet = sheetFor(code, 1);
      const names = sheet.pages.map((p) => p.name);
      expect(names.length).toBeGreaterThan(0);
      if (config.portal.pages) expect(names).toEqual(config.portal.pages.filter((p) => names.includes(p)));
      const mapped = new Set(config.fields.flatMap((f) => (f.official ? [f.official.page, ...(f.official.also ?? []).map((a) => a.page)] : [])));
      expect(new Set(names)).toEqual(mapped);
    }
  });

  it('Morocco: the home-page check comes before Personal information although the fields list it later', () => {
    const names = sheetFor('MA', 2).pages.map((p) => p.name);
    expect(names.indexOf('Home page: "Do I need a visa?" check')).toBe(0);
    expect(names.indexOf('Personal information')).toBeLessThan(names.indexOf('Personal information: passport'));
    expect(names.indexOf('Personal information: passport')).toBeLessThan(names.indexOf('Further information: trip'));
  });

  it('entries follow official.order inside a page', () => {
    for (const code of ['LK', 'MA', 'VN']) {
      const config = getOffered(code);
      const sheet = sheetFor(code, 1);
      for (const page of sheet.pages)
        for (const section of page.sections) {
          const orders = section.entries.map((e) => {
            const o = config.fields.find((f) => f.key === e.key)!.official!;
            return e.again ? o.also!.find((a) => a.page === page.name && a.name === e.officialName)!.order : o.order;
          });
          expect(orders).toEqual([...orders].sort((a, b) => a - b));
        }
    }
  });

  it('every mapped field appears with its official name, transform and the transformed value', () => {
    for (const code of ['LK', 'MA', 'VN']) {
      const { config, data } = filing(code, 1);
      const sheet = buildAssistSheet(config, data);
      const all = listEntries(sheet);
      for (const f of config.fields) {
        const mains = all.filter((x) => x.entry.key === f.key && !x.entry.again);
        if (!f.official) {
          expect(all.filter((x) => x.entry.key === f.key)).toEqual([]);
          continue;
        }
        expect(mains.length).toBeGreaterThan(0);
        const given = f.level === 'trip' ? data.trip[f.key] : data.travelers[0]!.answers[f.key];
        const raw = !f.derived ? given : f.derived.kind === 'constant' ? f.derived.value : 'Employee';
        for (const { entry: e, page } of mains) {
          expect(page.name).toBe(f.official.page);
          expect(e.officialName).toBe(f.official.name);
          expect(e.transform).toBe(f.official.transform);
          expect(e.value).toBe(applyTransform(f.official.transform, raw, f.official.map).value);
          expect(e.sensitive).toBe(f.sensitive);
        }
      }
    }
  });

  it('official.also: the value is listed again where the portal asks for it a second time', () => {
    const lk = sheetFor('LK', 1);
    const dob = listEntries(lk).filter((x) => x.entry.key === 'dateOfBirth');
    expect(dob.map((x) => Boolean(x.entry.again))).toEqual([false, true]);
    expect(dob[1]!.entry.value).toBe(dob[0]!.entry.value);
    expect(dob[1]!.entry.officialName).not.toBe(dob[0]!.entry.officialName);
    expect(dob[1]!.entry.value).toMatch(/^\d{2}-\d{2}-\d{4}$/);
  });

  it('values are in the portal format: Sri Lanka MM-DD-YYYY, Morocco and Vietnam DD/MM/YYYY, option texts', () => {
    const lk = sheetFor('LK', 1);
    const form = 'Application form (one page per applicant)';
    expect(entry(lk, form, 0, 'passport.expiryDate').value).toMatch(/^\d{2}-\d{2}-\d{4}$/);
    expect(entry(lk, form, 0, 'surname').value).toBe('TESTER');
    expect(entry(lk, form, 0, 'mobile').value).toBe('+972555550110');
    expect(entry(lk, form, 0, 'visaQuestions.inSriLankaNow')).toMatchObject({ value: 'No', optionText: 'No', transform: 'map' });
    const ma = sheetFor('MA', 1);
    expect(entry(ma, 'Home page: "Do I need a visa?" check', 0, 'nationality')).toMatchObject({ value: 'ISRAEL', optionText: 'ISRAEL' });
    expect(entry(ma, 'Further information: trip', 0, 'trip.arrivalDate').value).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
    const vn = sheetFor('VN', 1);
    expect(entry(vn, 'Trip', 0, 'trip.entryPort').optionText).toBe('Tan Son Nhat International Airport');
    expect(entry(vn, 'Trip', 0, 'trip.province')).toMatchObject({ transform: 'none', optionText: 'Ha Noi' });
    expect(entry(vn, 'Trip expenses', 0, 'trip.intendedExpensesUsd').value).toBe('1500');
    expect(entry(vn, 'Personal information', 0, 'surname').optionText).toBeUndefined();
  });
});

describe('buildAssistSheet: travelers and filing units', () => {
  it('group (Sri Lanka): a repeated page has one section per member, in filing order, trip values repeated', () => {
    const sheet = sheetFor('LK', 3);
    expect(sheet.filingUnit).toBe('group');
    const form = sheet.pages[0]!;
    expect(form.repeat).toBe('perTraveler');
    expect(form.sections.map((s) => s.traveler?.ref)).toEqual(['traveler-1', 'traveler-2', 'traveler-3']);
    expect(form.sections.map((s) => s.traveler?.role)).toEqual(['member', 'member', 'member']);
    expect(form.sections.map((s) => s.traveler?.index)).toEqual([0, 1, 2]);
    expect(form.sections.map((s) => s.traveler?.displayName)).toEqual(['Alex Tester', 'Jordan Tester', 'River Tester']);
    const passports = form.sections.map((s) => s.entries.find((e) => e.key === 'passport.number')!.value);
    expect(new Set(passports).size).toBe(3);
    const arrivals = form.sections.map((s) => s.entries.find((e) => e.key === 'trip.arrivalDate')!.value);
    expect(new Set(arrivals).size).toBe(1);
  });

  it('family (Morocco): applicant then beneficiaries on the person pages; once-only pages use the applicant', () => {
    const sheet = sheetFor('MA', 3);
    expect(sheet.travelers.map((t) => t.role)).toEqual(['applicant', 'beneficiary', 'beneficiary']);
    const personal = sheet.pages.find((p) => p.name === 'Personal information')!;
    expect(personal.repeat).toBe('perTraveler');
    expect(personal.sections.map((s) => s.traveler?.role)).toEqual(['applicant', 'beneficiary', 'beneficiary']);
    const home = sheet.pages.find((p) => p.name.startsWith('Home page'))!;
    expect(home.repeat).toBe('once');
    expect(home.sections).toHaveLength(1);
    expect(home.sections[0]!.traveler).toMatchObject({ ref: 'traveler-1', role: 'applicant' });
    const trip = sheet.pages.find((p) => p.name === 'Further information: trip')!;
    expect(trip.sections).toHaveLength(1);
    expect(trip.sections[0]!.traveler).toBeNull();
  });

  it('person (Vietnam): one traveler per sheet, every section belongs to that traveler', () => {
    const vn = getOffered('VN');
    const plan = planFilingSheets(vn, syntheticOrder(vn, { travelers: 2 }));
    const sheets = plan.map((p) => buildAssistSheet(vn, p.filingData));
    expect(sheets.map((s) => s.travelers.map((t) => t.ref))).toEqual([['traveler-1'], ['traveler-2']]);
    for (const [i, sheet] of sheets.entries())
      for (const page of sheet.pages) {
        expect(page.sections).toHaveLength(1);
        expect(page.sections[0]!.traveler?.ref).toBe(`traveler-${i + 1}`);
      }
    expect(entry(sheets[0]!, 'Passport', 0, 'passport.number').value).not.toBe(entry(sheets[1]!, 'Passport', 0, 'passport.number').value);
  });

  it('refuses a filing that does not fit the unit', () => {
    const code = (fn: () => unknown) => {
      try {
        fn();
      } catch (e) {
        return e instanceof AssistSheetError ? e.code : `other: ${String(e)}`;
      }
      return 'no error';
    };
    const vn = filing('VN', 1);
    const two = { ...vn.data, travelers: [vn.data.travelers[0]!, { ...vn.data.travelers[0]!, ref: 'x' }] };
    expect(code(() => buildAssistSheet(vn.config, two))).toBe('personNeedsOneTraveler');
    expect(code(() => buildAssistSheet(vn.config, { ...vn.data, travelers: [] }))).toBe('noTravelers');

    const lk = getOffered('LK');
    const eleven = syntheticOrder(lk, { travelers: 11 });
    const asGroup: FilingData = { ...eleven, travelers: eleven.travelers.map((t) => ({ ...t, role: 'member' as const })) };
    expect(code(() => buildAssistSheet(lk, asGroup))).toBe('tooManyTravelers');
    expect(code(() => buildAssistSheet(lk, { ...asGroup, travelers: asGroup.travelers.slice(0, 2).map((t) => ({ ...t, role: 'applicant' as const })) }))).toBe('badRoles');
    expect(code(() => buildAssistSheet(lk, { ...asGroup, travelers: [asGroup.travelers[0]!, asGroup.travelers[0]!] }))).toBe('duplicateTraveler');

    const ma = filing('MA', 2);
    const swapped = { ...ma.data, travelers: [ma.data.travelers[1]!, ma.data.travelers[0]!] };
    expect(code(() => buildAssistSheet(ma.config, swapped))).toBe('badRoles');
    const comingSoon = listCountries().find((c) => c.availability === 'comingSoon')!;
    expect(code(() => buildAssistSheet(comingSoon as unknown as OfferedCountry, ma.data))).toBe('notOffered');
  });

  it('error messages carry no answers', () => {
    const lk = getOffered('LK');
    const order = syntheticOrder(lk, { travelers: 11 });
    try {
      buildAssistSheet(lk, { ...order, travelers: order.travelers.map((t) => ({ ...t, role: 'member' as const })) });
      expect.unreachable();
    } catch (e) {
      expect(String((e as Error).message)).not.toMatch(/ZZ\d{7}|Tester|\d{4}-\d{2}-\d{2}/);
    }
  });
});

describe('buildAssistSheet: empty values and problems', () => {
  it('an empty optional value is empty and not required; an empty required value is empty and required', () => {
    // LK v6 (still served to orders paid under it) has optional fields that its successor no longer asks.
    const { config, data } = filing('LK', 1, true, 6);
    const lead = data.travelers[0]!;
    const without = { ...data, travelers: [{ ...lead, answers: { ...lead.answers, 'passport.number': '  ', occupation: null } }] };
    const sheet = buildAssistSheet(config, without);
    const form = 'Application form (one page per applicant)';
    expect(entry(sheet, form, 0, 'home.line2')).toMatchObject({ empty: true, required: false, value: '' });
    expect(entry(sheet, form, 0, 'trip.airline')).toMatchObject({ empty: true, required: false, value: '' });
    expect(entry(sheet, form, 0, 'passport.number')).toMatchObject({ empty: true, required: true, value: '' });
    expect(entry(sheet, form, 0, 'occupation')).toMatchObject({ empty: true, required: true });
    expect(entry(sheet, form, 0, 'surname')).toMatchObject({ empty: false, required: true });
    // "No" is an answer, not an empty value
    expect(entry(sheet, form, 0, 'visaQuestions.hasResidenceVisa')).toMatchObject({ empty: false, value: 'No' });
    expect(entry(sheet, form, 0, 'passport.number').optionText).toBeUndefined();
  });

  it('a value the portal format cannot take is withheld and flagged, with a warning that names no value', () => {
    const { config, data } = filing('MA', 1);
    const lead = data.travelers[0]!;
    const odd = { ...data, travelers: [{ ...lead, answers: { ...lead.answers, nationality: 'UTO', dateOfBirth: '12/03/1980', mobile: '055 555 0110' } }] };
    const sheet = buildAssistSheet(config, odd);
    expect(entry(sheet, 'Home page: "Do I need a visa?" check', 0, 'nationality')).toMatchObject({ value: '', empty: false, problem: 'unmappedValue' });
    expect(entry(sheet, 'Personal information', 0, 'dateOfBirth')).toMatchObject({ value: '', problem: 'invalidDate' });
    expect(entry(sheet, 'Personal information', 0, 'mobile')).toMatchObject({ value: '', problem: 'noCountryCode' });
    expect(sheet.warnings.some((w) => w.includes('unmappedValue'))).toBe(true);
    expect(sheet.warnings.join(' ')).not.toMatch(/UTO|12\/03\/1980|055/);
  });

  it('a "when" condition that does not hold makes the entry not required', () => {
    const config = mutable(filing('LK', 1, true, 6).config);
    const f = config.fields.find((x) => x.key === 'trip.flightNumber')!;
    f.required = true;
    f.when = { field: 'trip.purpose', equals: 'visiting_friends_relatives' };
    const { data } = filing('LK', 1, true, 6);
    const form = 'Application form (one page per applicant)';
    expect(entry(buildAssistSheet(config, data), form, 0, 'trip.flightNumber').required).toBe(false);
    const visiting = { ...data, trip: { ...data.trip, 'trip.purpose': 'visiting_friends_relatives' } };
    expect(entry(buildAssistSheet(config, visiting), form, 0, 'trip.flightNumber')).toMatchObject({ required: true, empty: true });
  });
});

describe('buildAssistSheet: values we fill in instead of asking', () => {
  it('Morocco: tourism, and the occupation from the age unless the traveler changed it', () => {
    const { config, data } = filing('MA', 3);
    const arrival = String(data.trip['trip.arrivalDate']);
    const dob = [undefined, `${Number(arrival.slice(0, 4)) - 10}-01-01`, undefined];
    const travelers = data.travelers.map((t, i) => {
      const { occupation: _o, ...rest } = t.answers;
      return { ...t, answers: { ...rest, ...(dob[i] ? { dateOfBirth: dob[i] } : {}), ...(i === 2 ? { occupation: 'Unemployed' } : {}) } };
    });
    const { 'trip.purpose': _p, ...trip } = data.trip;
    const sheet = buildAssistSheet(config, { ...data, trip, travelers });
    const at = (i: number) => sheet.pages.find((p) => p.name === 'Personal information')!.sections[i]!.entries.find((e) => e.key === 'occupation')!;
    expect([at(0).value, at(1).value, at(2).value]).toEqual(['Employee', 'Unemployed', 'Unemployed']);
    expect(entry(sheet, 'Home page: "Do I need a visa?" check', 0, 'trip.purpose')).toMatchObject({ value: 'TOURIST', empty: false });
  });

  it('an order paid under Morocco v7 still shows the answers it was asked for', () => {
    const { config, data } = filing('MA', 1, false, 7);
    const sheet = buildAssistSheet(config, data);
    expect(entry(sheet, 'Personal information', 0, 'occupation').value).toBe('Tester');
    expect(listEntries(sheet).find((x) => x.entry.key === 'trip.addressInMorocco')!.entry.empty).toBe(false);
  });
});

describe('buildAssistSheet: warnings name the traveler (review N6)', () => {
  it('a problem warning says which traveler, never the value', () => {
    const { config, data } = filing('LK', 3);
    const travelers = data.travelers.map((t, i) => (i === 2 ? { ...t, answers: { ...t.answers, dateOfBirth: '1990-02-30' } } : t));
    const sheet = buildAssistSheet(config, { ...data, travelers });
    const w = sheet.warnings.filter((x) => x.includes('invalidDate'));
    expect(w.length).toBeGreaterThan(0);
    expect(w.every((x) => x.startsWith('traveler 3, '))).toBe(true);
    expect(w.join()).not.toContain('1990-02-30');
    expect(sheet.travelers.every((t) => t.sensitive === true)).toBe(true);
  });
});

describe('buildAssistSheet: agency mailbox', () => {
  it('returns the mailbox, trimmed and in small letters, with the steps that need it', () => {
    for (const code of ['LK', 'MA', 'VN']) {
      const { config, data } = filing(code, 1);
      const sheet = buildAssistSheet(config, { ...data, agencyMailbox: '  Filing-DV00000@Agency.Example.TEST ' });
      expect(sheet.mailbox.address).toBe('filing-dv00000@agency.example.test');
      expect(sheet.mailbox.missing).toBe(false);
      expect(sheet.mailbox.portalEmailsIt).toBe(config.portal.needsMailbox);
      expect(sheet.mailbox.stepKeys.length).toBeGreaterThan(0);
      for (const key of sheet.mailbox.stepKeys) expect(sheet.steps.find((s) => s.key === key)!.usesMailbox).toBe(true);
    }
    expect(sheetFor('MA', 1).mailbox.stepKeys).toContain('enterEmail');
  });

  it("the traveler's own email address appears nowhere on the sheet", () => {
    for (const code of ['LK', 'MA', 'VN']) {
      const { config, data } = filing(code, code === 'VN' ? 1 : 2);
      expect(data.trip['email']).toBe('traveler.fake@example.test');
      const sheet = buildAssistSheet(config, data);
      expect(JSON.stringify(sheet)).not.toContain('traveler.fake@example.test');
      expect(listEntries(sheet).some((x) => x.entry.key === 'email')).toBe(false);
    }
  });

  it('no mailbox, or a broken one: missing, with a warning', () => {
    const { config, data } = filing('MA', 1);
    for (const bad of [null, '', 'not an address']) {
      const sheet = buildAssistSheet(config, { ...data, agencyMailbox: bad });
      expect(sheet.mailbox).toMatchObject({ address: null, missing: true });
      expect(sheet.warnings.some((w) => w.includes('agency mailbox'))).toBe(true);
    }
  });

  it("refuses a mailbox equal to a traveler's email: no address, a problem and a warning (review S3)", () => {
    // the reviewer's reproduction, on all three countries
    for (const code of ['LK', 'MA', 'VN']) {
      const { config, data } = filing(code, 1);
      const sheet = buildAssistSheet(config, { ...data, agencyMailbox: ' Traveler.Fake@example.test ' });
      expect(sheet.mailbox).toMatchObject({ address: null, missing: true, problem: 'sameAsTravelerEmail' });
      expect(JSON.stringify(sheet)).not.toContain('traveler.fake@example.test');
      expect(sheet.warnings.some((w) => w.includes("a traveler's own email"))).toBe(true);
    }
    // a second traveler's own address (answered at traveler level) counts too
    const { config, data } = filing('LK', 2);
    const travelers = data.travelers.map((t, i) => (i === 1 ? { ...t, answers: { ...t.answers, email: 'second.fake@example.test' } } : t));
    expect(buildAssistSheet(config, { ...data, travelers, agencyMailbox: 'second.fake@example.test' }).mailbox.problem).toBe('sameAsTravelerEmail');
    expect(buildAssistSheet(config, data).mailbox.problem).toBeUndefined();
  });

  it("refuses an override or a config mapping of the traveler's email (review S3)", () => {
    const { config, data } = filing('LK', 1);
    // the reviewer's reproduction: an override puts the traveler's address on the sheet
    const page = 'Application form (one page per applicant)';
    expect(() => buildAssistSheet(config, data, { overrides: { email: { page, name: 'Email', order: 1 } } })).toThrow(
      expect.objectContaining({ code: 'badOverride' }),
    );
    // the reviewer's reproduction: one edit in a country file maps it
    const edited = mutable(config);
    edited.fields.find((f) => f.key === 'email')!.official = { page, name: 'Email', order: 1, transform: 'lower' };
    expect(() => buildAssistSheet(edited, data)).toThrow(expect.objectContaining({ code: 'travelerEmailMapped' }));
    expect(() => buildAssistSheet(edited, data)).not.toThrow(/traveler\.fake/);
  });
});

describe('buildAssistSheet: files and steps', () => {
  it('lists the portal files per traveler, only the kinds sent to the government', () => {
    const ma = sheetFor('MA', 2);
    expect(ma.files.map((f) => f.traveler.ref)).toEqual(['traveler-1', 'traveler-2']);
    expect(ma.files[1]!.files.map((f) => f.kind).sort()).toEqual(['passportPage', 'photo']);
    const photo = ma.files[1]!.files.find((f) => f.kind === 'photo')!;
    expect(photo).toMatchObject({ fileName: 'DV-00000-photo-2.jpg', documentId: 'doc-photo-2', missing: false, format: 'jpeg', required: true });
    expect(photo.photo).toMatchObject({ widthPx: 413, heightPx: 531 });
    expect(ma.files[0]!.files.find((f) => f.kind === 'passportPage')).toMatchObject({ format: 'pdf', fileName: 'DV-00000-passportPage-1.pdf' });
    // Sri Lanka collects the passport page but the portal takes no upload
    expect(sheetFor('LK', 2).files.map((f) => f.files)).toEqual([[], []]);
  });

  it('a missing prepared file is listed as missing', () => {
    const { config, data } = filing('VN', 1);
    const sheet = buildAssistSheet(config, { ...data, documents: data.documents.filter((d) => d.kind !== 'photo') });
    expect(sheet.files[0]!.files.find((f) => f.kind === 'photo')).toMatchObject({ missing: true, fileName: null, documentId: null });
    expect(sheet.warnings.some((w) => w.includes('"photo"'))).toBe(true);
  });

  it('returns the portal steps in config order with kind and byHand, and links pages to steps', () => {
    for (const code of ['LK', 'MA', 'VN']) {
      const config = getOffered(code);
      const sheet = sheetFor(code, 1);
      expect(sheet.steps.map((s) => [s.key, s.kind, s.byHand, s.label])).toEqual(config.portal.steps.map((s) => [s.key, s.kind, s.byHand, s.label.en]));
      expect(sheet.steps.map((s) => s.position)).toEqual(sheet.steps.map((_, i) => i));
      for (const s of sheet.steps) if (['captcha', 'terms', 'declaration', 'emailLink', 'otp', 'review', 'finalSubmit', 'payment'].includes(s.kind)) expect(s.byHand).toBe(true);
      for (const page of sheet.pages) expect(sheet.steps.find((s) => s.key === page.stepKey)?.pages).toContain(page.name);
      expect(sheet.steps.filter((s) => s.usesFiles).map((s) => s.kind)).toEqual(sheet.files[0]!.files.length ? ['upload'] : []);
    }
  });

  it('carries the config version, the verification state and the passport-data marker', () => {
    const config = getOffered('MA');
    const sheet = sheetFor('MA', 1);
    expect(sheet).toMatchObject({ countryCode: 'MA', configVersion: config.version, fieldsVerified: false, verifiedAt: null, containsPassportData: true, officialUrl: config.portal.officialUrl });
  });

  it('is pure: same input, same output, input untouched, JSON-serialisable', () => {
    const { config, data } = filing('MA', 3);
    const before = JSON.stringify(data);
    const a = buildAssistSheet(config, data);
    const b = buildAssistSheet(config, data);
    expect(a).toEqual(b);
    expect(JSON.stringify(data)).toBe(before);
    expect(JSON.parse(JSON.stringify(a))).toEqual(a);
  });
});

describe('page traits', () => {
  it('describe every page the offered configs map a field to, and point at real portal steps', () => {
    for (const c of listCountries()) {
      if (c.availability !== 'offered') continue;
      const r = resolvePageLayout(c);
      expect({ code: c.code, undescribed: r.undescribedPages, unlisted: r.unlistedPages }).toEqual({ code: c.code, undescribed: [], unlisted: [] });
      for (const p of r.pages) expect(c.portal.steps.map((s) => s.key)).toContain(p.stepKey);
      for (const name of Object.keys(PAGE_TRAITS[c.code] ?? {})) expect(r.pages.map((p) => p.name)).toContain(name);
    }
  });

  it('a page nobody described is still shown, after the listed ones, with a warning', () => {
    const config = mutable(getOffered('VN'));
    config.fields.find((f) => f.key === 'religion')!.official!.page = 'A brand new page';
    const { data } = filing('VN', 1);
    const sheet = buildAssistSheet(config, data);
    expect(sheet.pages.at(-1)!.name).toBe('A brand new page');
    expect(sheet.warnings.filter((w) => w.includes('A brand new page'))).toHaveLength(2);
  });

  it('without portal.pages the pages keep the order of first mention', () => {
    const config = mutable(getOffered('VN'));
    delete (config.portal as { pages?: string[] }).pages;
    const names = buildAssistSheet(config, filing('VN', 1).data).pages.map((p) => p.name);
    expect(names[0]).toBe('Personal information');
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('overrides (test targets only)', () => {
  it('replace the format, mark the entry, and can add a field the config does not map', () => {
    const { config, data } = filing('LK', 1, false, 6);
    const form = 'Application form (one page per applicant)';
    const sheet = buildAssistSheet(config, data, {
      overrides: { dateOfBirth: { transform: 'dateYMD' }, sex: { transform: 'none' }, homeAddress: { page: form, name: 'Home address (mock)', order: 26 } },
    });
    expect(entry(sheet, form, 0, 'dateOfBirth')).toMatchObject({ value: data.travelers[0]!.answers['dateOfBirth'], transform: 'dateYMD', overridden: true });
    expect(entry(sheet, form, 0, 'sex')).toMatchObject({ value: 'F', transform: 'none', overridden: true });
    expect(entry(sheet, form, 0, 'homeAddress')).toMatchObject({ officialName: 'Home address (mock)', overridden: true });
    expect(entry(sheet, form, 0, 'surname').overridden).toBeUndefined();
    expect(listEntries(buildAssistSheet(config, data)).some((x) => x.entry.overridden || x.entry.key === 'homeAddress')).toBe(false);
  });

  it('refuses an override for an unknown field or an unmapped field without page and name', () => {
    const { config, data } = filing('LK', 1, false, 6);
    expect(() => buildAssistSheet(config, data, { overrides: { nope: { transform: 'upper' } } })).toThrow(/no such field/);
    expect(() => buildAssistSheet(config, data, { overrides: { homeAddress: { transform: 'upper' } } })).toThrow(/page and name/);
    expect(() => buildAssistSheet(config, data, { overrides: { surname: { transform: 'map' } } })).toThrow(/needs a map/);
  });
});
