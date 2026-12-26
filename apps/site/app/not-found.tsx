import { Actions, Heading, LinkButton, Main, Narrow, Text } from '@evisa/ui';
import { useMessages } from '#use-messages';

export default function NotFound() {
  const { t } = useMessages();
  return (
    <Main id="main" topLarge>
      <Narrow className="dv-stack dv-gap-4">
        <Heading level={1}>{t('notfound.title')}</Heading>
        <Text size="lead">{t('notfound.body')}</Text>
        <Actions>
          <LinkButton href="/trips" variant="secondary">{t('notfound.trips')}</LinkButton>
          <LinkButton href="/#destinations">{t('notfound.home')}</LinkButton>
        </Actions>
      </Narrow>
    </Main>
  );
}
