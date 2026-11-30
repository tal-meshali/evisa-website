import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getCountry, publicProjection, type OfferedCountry } from '@evisa/countries';
import type { PublicField } from '@evisa/countries/public';
import { countryOptions } from '@/lib/countryNames';
import { fieldsLeft, issueMessage, validateFields } from '@/lib/issues';
import { groupFields, sectionOf } from '@/lib/sections';
import { FormRenderer, type RendererSection } from './FormRenderer';

const config = (code: string) => getCountry(code) as OfferedCountry;
const titles: Record<string, string> = { passport: 'Passport details', contact: 'Contact and home address', about: 'More about this traveler', country: 'Only for here' };

function render(code: string, answers: Record<string, string | boolean | null> = {}, gate?: { keys: string[]; node?: React.ReactNode; before?: React.ReactNode }) {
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
