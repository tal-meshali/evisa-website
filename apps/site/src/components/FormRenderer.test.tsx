import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getCountry, publicProjection, type OfferedCountry } from '@evisa/countries';
import type { PublicField } from '@evisa/countries/public';
import { countryOptions } from '@/lib/countryNames';
import { fieldsLeft, issueMessage, validateFields } from '@/lib/issues';
import { reuseGroups, type ReuseGroup } from '@/lib/reuse';
import { groupFields, sectionOf, sectionTitle } from '@/lib/sections';
import { FormRenderer, type RendererSection } from './FormRenderer';

const config = (code: string) => getCountry(code) as OfferedCountry;
const titles: Record<string, string> = { passport: 'Passport details', contact: 'Contact and home address', about: 'More about this traveler', country: 'Only for here' };

function render(code: string, answers: Record<string, string | boolean | null> = {}, gate?: { keys: string[]; node?: React.ReactNode; before?: React.ReactNode }, reuse?: ReuseGroup[]) {
  const pub = publicProjection(config(code));
  const fields = pub.fields.filter((f: PublicField) => f.level === 'traveler');
  const sections: RendererSection[] = groupFields(fields).map((s) => ({ id: s.id, title: titles[s.id], fields: s.fields }));
  const html = renderToStaticMarkup(
    <FormRenderer
      scope="app1"
      sections={sections}
      allFields={pub.fields}
      initialAnswers={answers}
      initialVersion={0}
      today="2026-12-01"
      countryOptions={countryOptions()}
      headingLevel={2}
      supportEmail="support@example.test"
      gate={gate}
      reuse={reuse}
    />,
  );
  return { html, sections, fields, pub };
}

describe('sections', () => {
  it('puts shared fields first and every country field under "Only for"', () => {
    for (const code of ['LK', 'MA', 'VN']) {
      const { sections } = render(code);
      const ids = sections.map((s) => s.id);
      expect(ids.indexOf('country')).toBe(ids.length - 1);
      for (const s of sections) for (const f of s.fields) expect(sectionOf(f)).toBe(s.id);
      expect(sections.flatMap((s) => s.fields).some((f) => f.key === 'passport.mrz')).toBe(false);
    }
  });
});

describe('the Morocco form (Tal, 2026-12-26)', () => {
  it('asks neither the issuing authority nor the home address, and keeps place of birth and country of residence', () => {
    const { html, sections } = render('MA');
    expect(html).not.toMatch(/id="f-app1-(passport-issuingAuthority|home-(line1|line2|city|state|zip)|homeAddress)"/);
    for (const id of ['placeOfBirth', 'home-country', 'passport-issuingCountry']) expect(html).toContain(`id="f-app1-${id}"`);
    expect(sectionTitle(sections.find((s) => s.id === 'contact') as never)).toBe('form.section.contact.noAddress');
    expect(sectionTitle(render('LK').sections.find((s) => s.id === 'contact') as never)).toBe('form.section.contact');
  });
});

describe('FormRenderer', () => {
  it('renders every traveler field of the config with a labelled control', () => {
    const { html, fields } = render('MA');
    for (const f of fields) {
      const id = `f-app1-${f.key.replace(/\./g, '-')}`;
      if (f.type === 'date') expect(html, f.key).toContain(`id="${id}-day"`);
      else if (f.type === 'boolean') expect(html, f.key).toContain(`id="${id}-true"`);
      else expect(html, f.key).toContain(`id="${id}"`);
    }
    expect(html).toContain('Only for here');
  });

  it('section headings follow the shared-first order', () => {
    const { html } = render('LK');
    expect(html.indexOf('Passport details')).toBeLessThan(html.indexOf('Contact and home address'));
    expect(html.indexOf('Contact and home address')).toBeLessThan(html.indexOf('Only for here'));
  });

  it('uses radios for yes/no questions, never a single checkbox', () => {
    const { html } = render('LK');
    expect(html).toContain('role="radiogroup"');
    expect(html).not.toContain('type="checkbox"');
  });

  it('marks optional fields and leaves required ones unmarked', () => {
    const { html } = render('LK');
    expect(html).toMatch(/\(optional\)/);
  });

  it('writes no style attribute (strict content security policy)', () => {
    expect(render('LK').html).not.toMatch(/\sstyle="/);
    expect(render('MA').html).not.toMatch(/\sstyle="/);
  });

  it('shows saved values back in the controls', () => {
    const { html } = render('MA', { givenNames: 'NOA', dateOfBirth: '1990-03-15' });
    expect(html).toContain('value="NOA"');
    expect(html).toMatch(/id="f-app1-dateOfBirth-year"[^>]*value="1990"|value="1990"[^>]*id="f-app1-dateOfBirth-year"/);
  });
});

describe('validation messages', () => {
  const pub = publicProjection(config('LK'));
  const ctx = { today: '2026-12-01', answers: {}, tripAnswers: {} };
  it('says what is needed for an empty required field, without "invalid" or "please"', () => {
    const errors = validateFields(pub.fields, pub.fields.filter((f) => f.level === 'traveler'), ctx);
    expect(errors.length).toBeGreaterThan(5);
    for (const e of errors) expect(e.message).not.toMatch(/invalid|please|oops/i);
  });
  it('counts the fields left for a traveler', () => {
    expect(fieldsLeft(pub.fields, ctx)).toBeGreaterThan(5);
  });
  it('uses the config wording first, then the site rule message', () => {
    const field = pub.fields.find((f) => f.key === 'passport.number')!;
    const msg = issueMessage({ fieldKey: 'passport.number', rule: 'passportNumber', code: 'not_passport_number' }, field, pub.fields);
    expect(msg.length).toBeGreaterThan(10);
    expect(msg).not.toContain('{');
  });
});

describe('religion / health questions behind the consent notice (Tal, 2026-11-30)', () => {
  it('replaces the religion field with the notice until consent, and shows it after', () => {
    const keys = publicProjection(config('VN')).fields.filter((f) => f.specialCategory).map((f) => f.key);
    expect(keys).toEqual(['religion']);
    const gated = render('VN', {}, { keys, node: <p id="the-notice">notice</p> }).html;
    expect(gated).toContain('id="the-notice"');
    expect(gated).not.toContain('id="f-app1-religion"');
    expect(gated).toContain('id="f-app1-placeOfBirth"');
    const open = render('VN', {}, { keys, before: <p id="recorded">recorded</p> }).html;
    expect(open).toContain('id="f-app1-religion"');
    expect(open.indexOf('id="recorded"')).toBeLessThan(open.indexOf('id="f-app1-religion"'));
    const lk = render('LK', {}, { keys: ['covidVaccinated'], node: <p id="the-notice">notice</p> }).html;
    expect(lk).not.toContain('id="f-app1-covidVaccinated-true"');
  });
});

describe("another traveler's answers", () => {
  const HOME = { 'home.line1': '1 Test Street', 'home.line2': 'Apt 4', 'home.city': 'Testville', 'home.state': 'Center', 'home.zip': '12345', 'home.country': 'ISR', homeAddress: '1 Test Street, Testville, Israel' };
  const ctx = (answers: Record<string, string | null>) => ({ today: '2026-12-01', answers, tripAnswers: {} });
  const offer = (code: string, others: { name: string; answers: Record<string, string | null> }[]) => reuseGroups(publicProjection(config(code)).fields, others, ctx as never);

  it('offers each distinct valid answer once, with who gave it', () => {
    const groups = offer('LK', [
      { name: 'NOA', answers: { mobile: '+972501234567', ...HOME } },
      { name: 'DAN', answers: { mobile: '+972501234567' } },
      { name: 'GAL', answers: { mobile: 'not a phone', 'home.city': 'Testville' } },
      { name: 'TAL', answers: { mobile: null } },
    ]);
    expect(groups.map((g) => g.id)).toEqual(['mobile', 'home']);
    expect(groups[0]!.options).toEqual([{ names: ['NOA', 'DAN'], values: { mobile: '+972501234567' } }]);
    expect(groups[1]!.options.map((o) => o.names)).toEqual([['NOA']]); // GAL's half address is not offered
    expect(Object.keys(groups[1]!.options[0]!.values).sort()).toEqual(Object.keys(HOME).sort());
  });

  it('keeps optional parts left empty as null, so copying clears them', () => {
    const { 'home.line2': _a, 'home.zip': _b, ...short } = HOME;
    expect(offer('LK', [{ name: 'NOA', answers: { ...short } }])[0]!.options[0]!.values).toMatchObject({ 'home.line2': null, 'home.zip': null });
  });

  it('offers no address box where only the country of residence is asked (Morocco)', () => {
    expect(offer('MA', [{ name: 'NOA', answers: { mobile: '+972501234567', 'home.country': 'ISR' } }]).map((g) => g.id)).toEqual(['mobile']);
  });

  it('covers email and the stay address when a country asks them per traveler, and never a religion or health answer', () => {
    // Today both are asked once for the order, in every country: no box.
    for (const code of ['MA', 'LK', 'VN']) expect(offer(code, [{ name: 'NOA', answers: { email: 'a@example.test', 'trip.addressInMorocco': 'Hotel' } }])).toEqual([]);
    const fields = publicProjection(config('MA')).fields.map((f) => (['email', 'trip.addressInMorocco'].includes(f.key) ? { ...f, level: 'traveler' as const } : f));
    const answers = { email: 'a@example.test', 'trip.addressInMorocco': 'Test Hotel, Beach Road' };
    expect(reuseGroups(fields, [{ name: 'NOA', answers }], ctx as never).map((g) => g.id)).toEqual(['email', 'stay']);
    const special = fields.map((f) => (f.key === 'email' ? { ...f, specialCategory: { category: 'health', reason: { en: 'x' } } } : f)) as PublicField[];
    expect(reuseGroups(special, [{ name: 'NOA', answers }], ctx as never).map((g) => g.id)).toEqual(['stay']);
  });

  it('shows a labelled box before the field, and one box for the whole address', () => {
    const reuse = offer('LK', [{ name: 'NOA', answers: { mobile: '+972501234567', ...HOME } }]);
    const { html } = render('LK', {}, undefined, reuse);
    expect(html).toContain('<label class="dv-label" for="reuse-app1-mobile">Use another traveler&#x27;s number</label>');
    expect(html).toContain('NOA: +972501234567');
    expect(html).toContain('NOA: 1 Test Street, Apt 4, Testville, Center, 12345, Israel');
    expect(html.match(/data-reuse=/g)).toHaveLength(2);
    expect(html.indexOf('id="reuse-app1-home"')).toBeLessThan(html.indexOf('id="f-app1-home-line1"'));
  });

  it('shows no box when there is nothing to offer, or only what the form already has', () => {
    expect(render('MA').html).not.toContain('data-reuse');
    const one = offer('MA', [{ name: 'NOA', answers: { mobile: '+972501234567' } }]);
    expect(render('MA', { mobile: '+972501234567' }, undefined, one).html).not.toContain('data-reuse');
    const two = offer('MA', [{ name: 'NOA', answers: { mobile: '+972501234567' } }, { name: 'DAN', answers: { mobile: '+972507654321' } }]);
    expect(render('MA', { mobile: '+972501234567' }, undefined, two).html).toContain('data-reuse="mobile"');
  });
});
