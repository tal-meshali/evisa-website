'use server';

/**
 * Saving a country's service-fee rule (pricing squad). Admin only, with a fresh authenticator code (step-up,
 * the same 15-minute window as the Live/Draft switch); the service layer checks both again and writes
 * `pricing.rule_saved` to the activity log. No traveler data is read or written here.
 */
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { RuleIssue } from '@evisa/core';
import type { FormState } from '@/components/forms';
import { issueText, parseRuleForm } from '@/lib/pricing';
import { genericRefusal } from '@/lib/refusals';
import { savePricingRule } from '@/lib/services';
import { requireStaff } from '@/lib/session';
import { t } from '@/messages/en';

const at = () => Date.now();
const fail = (error: string, extra: Partial<FormState> = {}): FormState => ({ error, at: at(), ...extra });

export async function savePricingAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  if (s.staff.role !== 'admin') return fail(t('error.forbidden.title'));
  if (!s.mfaFresh) return fail(t('error.stepUp.required'), { stepUp: true });
  const countryCode = String(d.get('countryCode') ?? '').toUpperCase();
  const expectedVersion = Number(d.get('expectedVersion'));
  if (!/^[A-Z]{2}$/.test(countryCode) || !Number.isInteger(expectedVersion) || expectedVersion < 0) return fail(t('error.generic'));
  const parsed = parseRuleForm(d);
  if (!parsed.ok) return { fieldErrors: parsed.fieldErrors, at: at() };
  const note = String(d.get('note') ?? '').trim().slice(0, 500) || null;
  const r = await savePricingRule(s.actor, { countryCode, expectedVersion, ...parsed.rule, note });
  if (!r.ok) {
    if (r.code === 'mfa_required') return fail(t('error.stepUp.required'), { stepUp: true });
    if (r.code === 'version_conflict') return fail(t('pricing.edit.conflict'), { conflict: true });
    if (r.code === 'invalid_input' && Array.isArray(r.details.issues)) {
      const texts = [...new Set((r.details.issues as RuleIssue[]).map(issueText))];
      return fail(t('pricing.edit.invalid', { details: texts.join(' ') }));
    }
    return fail(genericRefusal(r));
  }
  revalidatePath('/pricing');
  revalidatePath(`/pricing/${countryCode}`);
  redirect(`/pricing/${countryCode}?done=${r.value.version}`);
}
