import type { z } from 'zod';
import { PassportDataInEmailError, findPassportData, type PassportDataFinding } from './guard';
import { emailBrandSchema, emailSchemas, type EmailBrand, type EmailKind, type EmailPayload, type RenderedEmail } from './types';

type Parsed<K extends EmailKind> = z.output<(typeof emailSchemas)[K]>;

/** One email, described once and rendered to both HTML and text so the two cannot drift apart. */
type Block =
  | { type: 'p'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'fees'; title: string; rows: { label: string; amount: string; sub?: string }[]; totalLabel: string; total: string }
  | { type: 'total'; label: string; amount: string }
  | { type: 'link'; label: string; url: string }
  | { type: 'code'; label: string; code: string };

interface EmailDoc {
  subject: string;
  heading: string;
  blocks: Block[];
}

export const PRIVATE_SERVICE_LINE =
  'is a private service, not a government site. We do not issue visas: the destination government decides every application.';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 12345 -> "₪123.45"; other currencies -> "USD 50.00". Integer arithmetic only. */
export function formatMinor(amountMinor: number, currency: string): string {
  let digits = 2;
  try {
    digits = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    /* unknown code: assume two digits */
  }
  const abs = Math.abs(amountMinor).toString().padStart(digits + 1, '0');
  const whole = (digits ? abs.slice(0, -digits) : abs).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const body = `${whole}${digits ? `.${abs.slice(-digits)}` : ''}`;
  return currency === 'ILS' ? `₪${body}` : `${currency} ${body}`;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "2026-12-03" -> "3 December 2026". No time-zone maths: calendar dates stay calendar dates. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

const builders: { [K in EmailKind]: (p: Parsed<K>, brand: EmailBrand) => EmailDoc } = {
  payment_received(p, brand) {
    const gov = p.governmentFeeLines.reduce((s, l) => s + l.amountMinor, 0);
    const svc = p.serviceFeeLines.reduce((s, l) => s + l.amountMinor, 0);
    const next = [
      'We check the details and documents you gave us. If anything is missing or unclear we email you a link to fix it.',
      `One of our agents files the application by hand on the official ${p.destinationName} government portal${p.fileByDate ? `. We aim to file by ${formatDate(p.fileByDate)}` : ''}.`,
      'We email you when the application is filed, and again when the government has made its decision.',
    ];
    return {
      subject: `Payment received for order ${p.orderPublicNo}`,
      heading: 'We received your payment',
      blocks: [
        { type: 'p', text: `Thank you. We received your payment for order ${p.orderPublicNo} (${p.destinationName}) on ${formatDate(p.paidOn)}.` },
        {
          type: 'fees',
          title: 'Government fee',
          rows: p.governmentFeeLines.map((l) => ({
            label: `Traveler ${l.travelerNo}`,
            amount: formatMinor(l.amountMinor, 'ILS'),
            ...(l.original
              ? { sub: `Official fee ${formatMinor(l.original.amountMinor, l.original.currency)}, converted at ${l.original.fxRate} on ${formatDate(l.original.fxDate)}` }
              : {}),
          })),
          totalLabel: 'Government fee total',
          total: formatMinor(gov, 'ILS'),
        },
        {
          type: 'fees',
          title: 'Service fee',
          rows: p.serviceFeeLines.map((l) => ({ label: `Traveler ${l.travelerNo}`, amount: formatMinor(l.amountMinor, 'ILS') })),
          totalLabel: 'Service fee total',
          total: formatMinor(svc, 'ILS'),
        },
        { type: 'total', label: 'Total paid', amount: formatMinor(gov + svc, 'ILS') },
        { type: 'p', text: `The government fee is what the ${p.destinationName} government charges. The service fee is what ${brand.name} charges for checking and filing your application.` },
        { type: 'p', text: 'What happens next:' },
        { type: 'list', ordered: true, items: next },
        { type: 'link', label: 'View your order', url: p.orderUrl },
      ],
    };
  },

  action_needed(p) {
    return {
      subject: `Action needed for order ${p.orderPublicNo}`,
      heading: 'We need something from you',
      blocks: [
        { type: 'p', text: `Before we can file your ${p.destinationName} application (order ${p.orderPublicNo}), please correct or replace the following:` },
        { type: 'list', items: p.items.map((i) => (i.travelerNo ? `Traveler ${i.travelerNo}: ${i.fieldLabel}` : i.fieldLabel)) },
        {
          type: 'p',
          text: p.respondByDate
            ? `Please do this by ${formatDate(p.respondByDate)} so we can file in time. For your security this email does not show the details themselves. Sign in to see and fix them.`
            : 'For your security this email does not show the details themselves. Sign in to see and fix them.',
        },
        { type: 'link', label: 'Fix this now', url: p.fixUrl },
      ],
    };
  },

  filed(p) {
    const refs = p.governmentReferences;
    const blocks: Block[] = [
      {
        type: 'p',
        text: `We filed your ${p.destinationName} application for ${p.travelerCount} ${plural(p.travelerCount, 'traveler', 'travelers')} with the government on ${formatDate(p.filedOn)} (order ${p.orderPublicNo}).`,
      },
    ];
    if (refs.length) {
      blocks.push({ type: 'p', text: `${plural(refs.length, 'Government reference', 'Government references')}:` });
      blocks.push({ type: 'list', items: refs });
    }
    blocks.push(
      { type: 'p', text: 'The government now reviews the application and makes the decision. We cannot speed it up or influence it. We will email you as soon as a decision is ready.' },
      { type: 'link', label: 'View your order', url: p.orderUrl },
    );
    return { subject: `Your application was filed (order ${p.orderPublicNo})`, heading: 'Your application was filed', blocks };
  },

  decision_ready(p) {
    return {
      subject: `A decision is ready for order ${p.orderPublicNo}`,
      heading: 'A decision is ready',
      blocks: [
        { type: 'p', text: `The government has made a decision on your ${p.destinationName} application (order ${p.orderPublicNo}).` },
        { type: 'p', text: 'For your security we do not send the decision or any document by email. Sign in to see it and download the file.' },
        { type: 'link', label: 'Sign in to view', url: p.signInUrl },
      ],
    };
  },

  sign_in_code(p, brand) {
    return {
      subject: `Your ${brand.name} sign-in code`,
      heading: 'Your sign-in code',
      blocks: [
        { type: 'code', label: 'Enter this code to sign in', code: p.code },
        { type: 'p', text: `The code works once and expires in ${p.expiresInMinutes} ${plural(p.expiresInMinutes, 'minute', 'minutes')}. We will never ask you for it by phone or chat.` },
        { type: 'p', text: 'If you did not ask to sign in, you can ignore this email.' },
      ],
    };
  },

  resume_link(p) {
    return {
      subject: p.destinationName ? `Continue your ${p.destinationName} application` : 'Continue your application',
      heading: 'Continue where you left off',
      blocks: [
        { type: 'p', text: `We saved your${p.destinationName ? ` ${p.destinationName}` : ''} application. You can continue on any device.` },
        { type: 'link', label: 'Continue your application', url: p.resumeUrl },
        {
          type: 'p',
          text: `${p.expiresInHours ? `The link expires in ${p.expiresInHours} ${plural(p.expiresInHours, 'hour', 'hours')}. ` : ''}Nothing is filed and nothing is charged until you review and pay. If you did not start an application, you can ignore this email.`,
        },
      ],
    };
  },
};

/** Free-text payload fields that are scanned at render time. URLs, codes and government references are not. */
function scanFreeText(kind: EmailKind, payload: Record<string, unknown>): PassportDataFinding[] {
  const findings: PassportDataFinding[] = [];
  if (typeof payload.destinationName === 'string') findings.push(...findPassportData(payload.destinationName, `${kind}.destinationName`));
  if (Array.isArray(payload.items)) {
    payload.items.forEach((item: { fieldLabel: string }, i) => findings.push(...findPassportData(item.fieldLabel, `${kind}.items[${i}].fieldLabel`)));
  }
  return findings;
}

const S = {
  body: 'margin:0;padding:0;background-color:#f4f4f1;',
  wrap: 'max-width:600px;margin:0 auto;padding:24px 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1a1a1a;',
  card: 'background-color:#ffffff;border:1px solid #d9d9d4;padding:24px;',
  h1: 'font-size:22px;line-height:1.3;margin:0 0 16px 0;color:#1a1a1a;',
  h2: 'font-size:16px;margin:20px 0 4px 0;color:#1a1a1a;',
  p: 'margin:0 0 14px 0;',
  table: 'width:100%;border-collapse:collapse;margin:0 0 8px 0;',
  td: 'padding:6px 0;border-bottom:1px solid #e5e5e0;vertical-align:top;text-align:start;',
  amount: 'padding:6px 0;border-bottom:1px solid #e5e5e0;vertical-align:top;text-align:end;white-space:nowrap;',
  sub: 'font-size:13px;color:#555555;',
  button: 'display:inline-block;background-color:#1a3c6e;color:#ffffff;padding:12px 20px;text-decoration:underline;font-weight:bold;',
  code: 'font-family:Consolas,Menlo,monospace;font-size:28px;letter-spacing:4px;font-weight:bold;margin:0 0 14px 0;',
  footer: 'font-size:13px;color:#555555;margin:16px 0 0 0;',
};

function blockHtml(block: Block): string {
  const e = escapeHtml;
  switch (block.type) {
    case 'p':
      return `<p style="${S.p}">${e(block.text)}</p>`;
    case 'list': {
      const tag = block.ordered ? 'ol' : 'ul';
      return `<${tag} style="${S.p}padding-inline-start:22px;">${block.items.map((i) => `<li>${e(i)}</li>`).join('')}</${tag}>`;
    }
    case 'fees':
      return (
        `<h2 style="${S.h2}">${e(block.title)}</h2>` +
        `<table role="presentation" data-fee-section="${e(block.title)}" style="${S.table}">` +
        block.rows
          .map(
            (r) =>
              `<tr><td style="${S.td}">${e(r.label)}${r.sub ? `<br><span style="${S.sub}">${e(r.sub)}</span>` : ''}</td><td style="${S.amount}">${e(r.amount)}</td></tr>`,
          )
          .join('') +
        `<tr><td style="${S.td}"><strong>${e(block.totalLabel)}</strong></td><td style="${S.amount}"><strong>${e(block.total)}</strong></td></tr></table>`
      );
    case 'total':
      return `<p style="${S.p}font-size:18px;"><strong>${e(block.label)}: ${e(block.amount)}</strong></p>`;
    case 'link':
      return `<p style="${S.p}"><a href="${e(block.url)}" style="${S.button}">${e(block.label)}</a></p><p style="${S.p}${S.sub}">If the button does not work, copy this address into your browser:<br>${e(block.url)}</p>`;
    case 'code':
      return `<p style="${S.p}">${e(block.label)}:</p><p style="${S.code}">${e(block.code)}</p>`;
  }
}

function blockText(block: Block): string {
  switch (block.type) {
    case 'p':
      return block.text;
    case 'list':
      return block.items.map((item, i) => (block.ordered ? `${i + 1}. ${item}` : `- ${item}`)).join('\n');
    case 'fees':
      return [
        block.title.toUpperCase(),
        ...block.rows.flatMap((r) => [`  ${r.label}: ${r.amount}`, ...(r.sub ? [`    ${r.sub}`] : [])]),
        `  ${block.totalLabel}: ${block.total}`,
      ].join('\n');
    case 'total':
      return `${block.label}: ${block.amount}`;
    case 'link':
      return `${block.label}:\n${block.url}`;
    case 'code':
      return `${block.label}:\n\n    ${block.code}`;
  }
}

function footerLines(brand: EmailBrand): string[] {
  return [
    `${brand.name} ${PRIVATE_SERVICE_LINE}`,
    `${brand.legalName}, company number ${brand.companyNumber}, ${brand.address}`,
    `Questions? Write to ${brand.supportEmail}. Please do not send passport details or documents by email.`,
  ];
}

/**
 * Renders one transactional email. Validates the payload with a strict schema (unknown keys are refused)
 * and refuses free-text fields that look like passport data. Throws on either.
 */
export function renderEmail<K extends EmailKind>(kind: K, payload: EmailPayload<K>, brand: EmailBrand): RenderedEmail {
  const schema = emailSchemas[kind];
  if (!schema) throw new Error(`Unknown email kind "${String(kind)}"`);
  const parsedBrand = emailBrandSchema.safeParse(brand);
  if (!parsedBrand.success) throw new Error('renderEmail needs the brand parameter (name, legalName, companyNumber, address, supportEmail)');
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    // Paths and messages only: never echo payload values into an error.
    throw new Error(`Invalid ${kind} email payload: ${parsed.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.code}`).join('; ')}`);
  }
  const findings = scanFreeText(kind, parsed.data as Record<string, unknown>);
  if (findings.length) throw new PassportDataInEmailError(findings);

  const doc = (builders[kind] as (p: unknown, b: EmailBrand) => EmailDoc)(parsed.data, brand);
  const footer = footerLines(brand);

  const html = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(doc.subject)}</title>
</head>
<body style="${S.body}">
<div style="${S.wrap}">
<div style="${S.card}">
<p style="${S.p}font-weight:bold;">${escapeHtml(brand.name)}</p>
<h1 style="${S.h1}">${escapeHtml(doc.heading)}</h1>
${doc.blocks.map(blockHtml).join('\n')}
</div>
<div role="contentinfo">
${footer.map((line) => `<p style="${S.footer}">${escapeHtml(line)}</p>`).join('\n')}
</div>
</div>
</body>
</html>
`;
  const text = `${[brand.name, '', doc.heading, '', ...doc.blocks.map(blockText).flatMap((b) => [b, '']), '--', ...footer].join('\n')}\n`;
  return { subject: doc.subject, html, text };
}
