'use client';

import { Button, Heading, Main, Narrow, Text } from '@evisa/ui';
import { t } from '@/messages';

/** The message never includes an error string from the server (DESIGN 2.18). */
export function ErrorScreen({ reset, supportEmail, inApply }: { reset: () => void; supportEmail: string; inApply?: boolean }) {
  return (
    <Main id="main" topLarge>
      <Narrow className="dv-stack dv-gap-4">
        <Heading level={1}>{t('error.title')}</Heading>
        <Text size="lead">{t('error.body', { supportEmail })}</Text>
        {inApply ? <Text>{t('error.apply.saved')}</Text> : null}
        <div>
          <Button onClick={() => reset()}>{t('error.retry')}</Button>
        </div>
      </Narrow>
    </Main>
  );
}
