'use client';

/** Account forms (DESIGN.md 2.6): preferences, a password-change link, new recovery codes. */
import { useState } from 'react';
import { Notice } from '@evisa/ui';
import { changePasswordLinkAction, newRecoveryCodesAction, savePreferencesAction } from '@/app/(auth)/actions';
import { t } from '@/messages/en';
import { ActionForm, FieldError, SubmitButton, useFieldProps, type FormState } from './forms';

export function PreferencesForm({ theme }: { theme: string }) {
  return (
    <ActionForm action={savePreferencesAction} className="bo-form" data-testid="preferences-form">
      <fieldset className="bo-fieldset">
        <legend className="dv-visually-hidden">{t('account.theme')}</legend>
        <div className="bo-options bo-options--row">
          {(['light', 'dark', 'system'] as const).map((v) => (
            <label key={v} className="dv-check dv-check--sm">
              <input type="radio" name="theme" value={v} defaultChecked={theme === v} /> <span>{t(`account.theme.${v}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div><SubmitButton variant="secondary" size="sm">{t('account.save')}</SubmitButton></div>
    </ActionForm>
  );
}

export function PasswordLinkForm({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  return (
    <ActionForm action={changePasswordLinkAction} onDone={(s: FormState) => setSent(!!s.data?.sent)} className="bo-stack">
      <p className="bo-p bo-muted">{t('account.signedInAs', { email })}</p>
      {sent ? <Notice tone="success" role="status">{t('forgot.sent')}</Notice> : null}
      <div><SubmitButton variant="secondary" size="sm">{t('account.changePassword')}</SubmitButton></div>
    </ActionForm>
  );
}

function PasswordField() {
  const aria = useFieldProps('password');
  return (
    <div className="dv-field">
      <label className="dv-label" htmlFor="codes-password">{t('signIn.password')}</label>
      <input id="codes-password" type="password" name="password" className="dv-input" autoComplete="current-password" required {...aria} />
      <FieldError name="password" />
    </div>
  );
}

function CodeField() {
  const aria = useFieldProps('code');
  return (
    <div className="dv-field">
      <label className="dv-label" htmlFor="codes-code">{t('stepUp.code')}</label>
      <input id="codes-code" name="code" className="dv-input" inputMode="numeric" autoComplete="one-time-code" maxLength={9} required {...aria} />
      <FieldError name="code" />
    </div>
  );
}

/** Ten new codes after a fresh authenticator code and the password (DESIGN section 2, rule 7). */
export function RecoveryCodesForm() {
  const [codes, setCodes] = useState<string[] | null>(null);
  if (codes) {
    return (
      <div className="bo-stack" data-testid="new-codes">
        <Notice tone="warning" role="status">{t('account.codes.shown')}</Notice>
        <ul className="bo-codes">{codes.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>
    );
  }
  return (
    <ActionForm action={newRecoveryCodesAction} data-testid="new-codes-form" onDone={(s: FormState) => { const c = s.data?.codes; if (Array.isArray(c)) setCodes(c as string[]); }} className="bo-form bo-form--narrow">
      <p className="bo-p">{t('account.codes.new.body')}</p>
      <CodeField />
      <PasswordField />
      <div><SubmitButton variant="secondary" size="sm">{t('account.newCodes')}</SubmitButton></div>
    </ActionForm>
  );
}
