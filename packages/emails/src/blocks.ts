/** What an email is made of, shared by the English and Hebrew builders. */
import type { z } from 'zod';
import type { emailSchemas, EmailBrand, EmailKind } from './types';

export type Parsed<K extends EmailKind> = z.output<(typeof emailSchemas)[K]>;

/** One email, described once and rendered to both HTML and text so the two cannot drift apart. */
export type Block =
  | { type: 'p'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'fees'; title: string; rows: { label: string; amount: string; sub?: string }[]; totalLabel: string; total: string }
  | { type: 'total'; label: string; amount: string }
  | { type: 'link'; label: string; url: string }
  | { type: 'code'; label: string; code: string };

export interface EmailDoc {
  subject: string;
  heading: string;
  blocks: Block[];
}

export type EmailBuilders = { [K in EmailKind]: (p: Parsed<K>, brand: EmailBrand) => EmailDoc };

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
  const text = currency === 'ILS' ? `₪${body}` : `${currency} ${body}`;
  return amountMinor < 0 ? `-${text}` : text;
}

/**
 * Marks a left-to-right run (order number, amount, reference) inside Hebrew. HTML turns it into `<bdi dir="ltr">`.
 * The subject and the plain text drop the marks: such runs read correctly there without them, and invisible characters
 * would be copied along with a reference.
 */
export const ltr = (value: string): string => `\u2066${value}\u2069`;
export const withoutMarks = (text: string): string => text.replace(/[\u2066\u2069]/g, '');
export const marksToHtml = (escaped: string): string => escaped.replace(/\u2066([^\u2066\u2069]*)\u2069/g, '<bdi dir="ltr">$1</bdi>');
