import { ActionForm, SubmitButton, TextInput } from '@/components/forms';
import { setPasswordAction } from '@/app/(auth)/actions';
import { t } from '@/messages/en';

/** Sets a password from an invite or a reset link. The email is shown as a (hidden-from-edit) username so password managers file it correctly. */
export function PasswordForm({ token, kind, email, submit }: { token: string; kind: 'invite' | 'reset'; email: string; submit: string }) {
  return (
    <ActionForm action={setPasswordAction}>
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="kind" value={kind} />
      <TextInput name="username" type="email" label={t('signIn.email')} autoComplete="username" defaultValue={email} readOnly />
      <TextInput name="password" type="password" label={t('password.new')} hint={t('password.tooShort')} autoComplete="new-password" autoFocus required />
      <TextInput name="passwordAgain" type="password" label={t('invite.confirm')} autoComplete="new-password" required />
      <SubmitButton variant="primary" block>{submit}</SubmitButton>
    </ActionForm>
  );
}
