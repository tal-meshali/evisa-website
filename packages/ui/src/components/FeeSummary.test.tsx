import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FeeSummary, FeeSummaryError, type FeeSummaryProps, type GovernmentFeeLine, type ServiceFeeLine } from './FeeSummary';

const governmentFee: GovernmentFeeLine = {
  kind: 'government_fee',
  amountMinor: 56000,
  currency: 'ILS',
  note: 'Paid to the Moroccan government',
  original: { amountMinor: 15400, currency: 'USD' },
  originalNote: 'charged by the government',
};
const serviceFee: ServiceFeeLine = { kind: 'service_fee', amountMinor: 21000, currency: 'ILS', note: 'Checking and filing' };
const total = { amountMinor: 77000, currency: 'ILS' };

const render = (props: FeeSummaryProps) => renderToStaticMarkup(<FeeSummary {...props} />);
const rows = (html: string) => [...html.matchAll(/<div class="dv-fees__row[^"]*" data-fee="([a-z_]+)">(.*?)<\/div>/g)].map((m) => ({ fee: m[1], html: m[2] as string }));

describe('FeeSummary', () => {
  it('renders the design markup: a dl with one row per fee and a total row', () => {
    const html = render({ governmentFee, serviceFee, total });
    expect(html).toMatch(/^<dl class="dv-fees">/);
    expect(rows(html).map((r) => r.fee)).toEqual(['government_fee', 'service_fee', 'total']);
    expect(html).toContain('<div class="dv-fees__row dv-fees__row--total" data-fee="total"><dt>Total</dt>');
  });

  it('never renders one merged fee row: government and service fees are separate rows with their own amounts', () => {
    const html = render({ governmentFee, serviceFee, total });
    const [gov, service, sum] = rows(html);
    expect(gov?.html).toContain('Government fee');
    expect(gov?.html).toContain('₪560.00');
    expect(gov?.html).not.toContain('service fee');
    expect(gov?.html).not.toContain('₪210.00');
    expect(service?.html).toContain('Our service fee');
    expect(service?.html).toContain('₪210.00');
    expect(service?.html).not.toContain('Government');
    expect(service?.html).not.toContain('₪560.00');
    // The summed amount appears once, in the total row only
    expect(html.split('₪770.00').length - 1).toBe(1);
    expect(sum?.html).toContain('₪770.00');
    expect(gov?.html).not.toContain('₪770.00');
    expect(service?.html).not.toContain('₪770.00');
  });

  it('keeps the two fee rows separate when there is no total', () => {
    const html = render({ governmentFee, serviceFee, size: 'sm' });
    expect(html).toMatch(/^<dl class="dv-fees dv-fees--sm">/);
    expect(rows(html).map((r) => r.fee)).toEqual(['government_fee', 'service_fee']);
    expect(html).not.toContain('₪770.00');
  });

  it('still renders two rows when a fee is zero', () => {
    const html = render({ governmentFee: { kind: 'government_fee', amountMinor: 0, currency: 'ILS' }, serviceFee, total: { amountMinor: 21000, currency: 'ILS' } });
    expect(rows(html).map((r) => r.fee)).toEqual(['government_fee', 'service_fee', 'total']);
    expect(rows(html)[0]?.html).toContain('₪0.00');
  });

  it('shows ILS first, then the government\'s original-currency amount as a sub-line', () => {
    const gov = rows(render({ governmentFee, serviceFee, total }))[0]?.html ?? '';
    expect(gov).toContain('<dd><span class="dv-fees__amount">₪560.00</span><span class="dv-fees__sub" data-fee-original=""><span class="dv-fees__amount">$154.00</span> charged by the government</span></dd>');
    expect(gov.indexOf('₪560.00')).toBeLessThan(gov.indexOf('$154.00'));
  });

  it('has no original-currency sub-line on the service fee or the total', () => {
    const [, service, sum] = rows(render({ governmentFee, serviceFee, total }));
    expect(service?.html).not.toContain('data-fee-original');
    expect(sum?.html).not.toContain('data-fee-original');
  });

  it('puts notes under the labels and takes translated labels', () => {
    const html = render({
      governmentFee: { ...governmentFee, label: 'אגרה ממשלתית' },
      serviceFee: { ...serviceFee, label: 'דמי שירות' },
      total: { ...total, label: 'סה״כ' },
    });
    expect(html).toContain('<dt>אגרה ממשלתית<span class="dv-fees__sub">Paid to the Moroccan government</span></dt>');
    expect(html).toContain('<dt>דמי שירות<span class="dv-fees__sub">Checking and filing</span></dt>');
    expect(html).toContain('<dt>סה״כ</dt>');
  });

  it('refuses a total that is not the sum of the two lines', () => {
    expect(() => render({ governmentFee, serviceFee, total: { amountMinor: 77001, currency: 'ILS' } })).toThrow(FeeSummaryError);
  });

  it('refuses mixed charge currencies', () => {
    expect(() => render({ governmentFee: { ...governmentFee, currency: 'USD' }, serviceFee, total })).toThrow(FeeSummaryError);
    expect(() => render({ governmentFee, serviceFee, total: { amountMinor: 77000, currency: 'USD' } })).toThrow(FeeSummaryError);
  });

  it('refuses lines of the wrong kind (a caller bypassing the types)', () => {
    const wrong = { ...serviceFee } as unknown as GovernmentFeeLine;
    expect(() => render({ governmentFee: wrong, serviceFee })).toThrow(FeeSummaryError);
    const alsoWrong = { ...governmentFee } as unknown as ServiceFeeLine;
    expect(() => render({ governmentFee, serviceFee: alsoWrong })).toThrow(FeeSummaryError);
  });

  it('refuses float amounts with FeeSummaryError', () => {
    expect(() => render({ governmentFee: { ...governmentFee, amountMinor: 560.5 }, serviceFee })).toThrow(FeeSummaryError);
    expect(() => render({ governmentFee, serviceFee: { ...serviceFee, amountMinor: Number.NaN } })).toThrow(FeeSummaryError);
    expect(() => render({ governmentFee: { ...governmentFee, original: { amountMinor: 1.5, currency: 'USD' } }, serviceFee })).toThrow(FeeSummaryError);
  });

  it('refuses negative lines: a discount or net-off cannot be folded into a fee', () => {
    // The sums below are consistent, so only the sign check can stop them
    expect(() => render({ governmentFee, serviceFee: { ...serviceFee, amountMinor: -100 }, total: { amountMinor: 55900, currency: 'ILS' } })).toThrow(FeeSummaryError);
    expect(() => render({ governmentFee: { ...governmentFee, amountMinor: -56000 }, serviceFee, total: { amountMinor: -35000, currency: 'ILS' } })).toThrow(FeeSummaryError);
    expect(() => render({ governmentFee: { ...governmentFee, original: { amountMinor: -1, currency: 'USD' } }, serviceFee })).toThrow(FeeSummaryError);
    expect(() => render({ governmentFee: { ...governmentFee, amountMinor: 0 }, serviceFee: { ...serviceFee, amountMinor: 0 }, total: { amountMinor: -0, currency: 'ILS' } })).not.toThrow();
  });

  it('refuses a bad currency code with FeeSummaryError', () => {
    expect(() => render({ governmentFee: { ...governmentFee, currency: 'ils' }, serviceFee: { ...serviceFee, currency: 'ils' } })).toThrow(FeeSummaryError);
  });

  it('has a footnote slot under the rows that adds no row', () => {
    const html = render({ governmentFee, serviceFee, total, footnote: 'Converted at the rate of 3 May 2027.', className: 'x' });
    expect(html).toMatch(/^<div class="dv-fees-block x"><dl class="dv-fees">/);
    expect(html).toMatch(/<\/dl><p class="dv-fees__sub dv-fees__footnote">Converted at the rate of 3 May 2027.<\/p><\/div>$/);
    expect(rows(html).map((r) => r.fee)).toEqual(['government_fee', 'service_fee', 'total']);
  });

  it('the type has no way to pass one combined fee', () => {
    // @ts-expect-error governmentFee and serviceFee are both required
    const missing: FeeSummaryProps = { governmentFee };
    // @ts-expect-error a service line cannot be passed as the government fee
    const swapped: FeeSummaryProps = { governmentFee: serviceFee, serviceFee };
    expect(missing).toBeDefined();
    expect(swapped).toBeDefined();
  });
});
