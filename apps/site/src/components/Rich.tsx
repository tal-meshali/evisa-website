import type { ReactNode } from 'react';
import { useMessages } from '#use-messages';
import { type MessageKey, type Params } from '@/messages';

/**
 * Renders a message whose <tag>…</tag> marks become elements. `tags` maps a tag name to an href (a link) or
 * to a render function. `strong` is built in. A tag without a mapping renders as plain text.
 */
export function Rich({ k, params, tags = {} }: { k: MessageKey; params?: Params; tags?: Record<string, string | ((text: string) => ReactNode)> }) {
  const { parts } = useMessages();
  return (
    <>
      {parts(k, params).map((part, i) => {
        if (typeof part === 'string') return part;
        const target = tags[part.tag];
        if (typeof target === 'function') return <span key={i}>{target(part.text)}</span>;
        if (typeof target === 'string') {
          const external = /^https?:/.test(target);
          return (
            <a key={i} href={target} rel={external ? 'noopener noreferrer external' : undefined}>
              {part.text}
            </a>
          );
        }
        if (part.tag === 'strong') return <strong key={i}>{part.text}</strong>;
        return part.text;
      })}
    </>
  );
}

export const LEGAL_LINKS = { refunds: '/legal/refunds', privacy: '/legal/privacy', terms: '/legal/terms' } as const;
