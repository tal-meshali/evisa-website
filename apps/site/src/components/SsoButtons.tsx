import { Stack, Text } from '@evisa/ui';
import { ssoProviders } from '@/lib/sso.config';
import { useMessages } from '#use-messages';
import { SubmitButton } from './SubmitButton';

/**
 * "Continue with Google / Apple" next to the email code (Tal's decision 6). One plain form per provider, posted
 * to /sign-in/sso, which answers with a redirect to the provider. Nothing shows when no provider is configured.
 */
export function SsoButtons({ next }: { next: string | null }) {
  const { t } = useMessages();
  const providers = ssoProviders();
  if (providers.length === 0) return null;
  return (
    <Stack as="section" aria-labelledby="sso-title" data-testid="sso">
      <Text id="sso-title" size="sm" muted>
        {t('signin.sso.or')}
      </Text>
      {providers.map((p) => (
        <form key={p.id} method="post" action="/sign-in/sso">
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <input type="hidden" name="provider" value={p.id} />
          <SubmitButton variant="secondary" block>
            {t('signin.sso.continue', { provider: p.name })}
          </SubmitButton>
        </form>
      ))}
    </Stack>
  );
}
