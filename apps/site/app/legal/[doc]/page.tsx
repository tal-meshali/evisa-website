import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Markdown from 'react-markdown';
import { POLICY } from '@evisa/core';
import { isPublicLegalSlug } from '@evisa/legal';
import { Heading, Main, Narrow, Notice, Text } from '@evisa/ui';
import { legalPage } from '@/lib/legal';
import { getMessages } from '@/messages/server';

type Props = { params: Promise<{ doc: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getMessages();
  const { doc } = await params;
  if (!isPublicLegalSlug(doc)) return {};
  const page = await legalPage(doc).catch(() => null);
  // Drafts that a lawyer has not reviewed are not indexed.
  return { title: t('meta.legal', { title: page?.title ?? '', brand: POLICY.brand.name }), robots: { index: false, follow: true } };
}

/** Removes the page's own first heading (the title is the H1 above) and the banner line the Notice shows. */
function body(markdown: string, banner: string): string {
  return markdown
    .replace(/^\s*#\s+.*\n/, '')
    .split('\n')
    .filter((line) => line.replace(/[>*_\s]/g, '') !== banner.replace(/[>*_\s]/g, ''))
    .join('\n');
}

export default async function LegalPage({ params }: Props) {
  const { t } = await getMessages();
  const { doc } = await params;
  // Internal documents (breach runbook, data requests) and unknown slugs are a 404.
  if (!isPublicLegalSlug(doc)) notFound();
  const page = await legalPage(doc).catch((error: unknown) => {
    console.error('legal page failed', doc, error instanceof Error ? error.name : 'error');
    return null;
  });
  if (!page) {
    return (
      <Main id="main">
        <Narrow className="dv-stack dv-gap-4">
          <Heading level={1}>{t('help.title')}</Heading>
          <Text>{t('legal.missing', { supportEmail: POLICY.brand.supportEmail })}</Text>
        </Narrow>
      </Main>
    );
  }
  return (
    <Main id="main">
      <Narrow className="dv-stack dv-gap-4">
        <Heading level={1}>{page.title}</Heading>
        {page.draft ? (
          <Notice tone="warning" title={page.banner}>
            {t('legal.draft')}
          </Notice>
        ) : null}
        <div className="dv-prose">
          {/* react-markdown never renders raw HTML unless a plugin is added; skipHtml also drops it from the output. */}
          <Markdown
            skipHtml
            components={{
              h1: ({ children }) => <h2 className="dv-h2">{children}</h2>,
              h2: ({ children }) => <h2 className="dv-h2">{children}</h2>,
              h3: ({ children }) => <h3 className="dv-h3">{children}</h3>,
              h4: ({ children }) => <h4 className="dv-h4">{children}</h4>,
              a: ({ href, children }) => (
                <a href={href} rel={href && /^https?:/.test(href) ? 'noopener noreferrer external' : undefined}>
                  {children}
                </a>
              ),
              table: ({ children }) => (
                <div className="dv-table-wrap" role="region" aria-label={page.title} tabIndex={0}>
                  <table className="dv-table">{children}</table>
                </div>
              ),
            }}
          >
            {body(page.markdown, page.banner)}
          </Markdown>
        </div>
      </Narrow>
    </Main>
  );
}
