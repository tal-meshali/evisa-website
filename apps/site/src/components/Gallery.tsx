'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Label, SearchInput, Text } from '@evisa/ui';
import { useMessages } from '#use-messages';

export interface GalleryCard {
  code: string;
  /** Lower-case text the search matches: the country name and adjective. */
  search: string;
  href: string;
  body: ReactNode;
}

/** Destination cards with a search filter and position dots (behaviour of the design's Main screen). */
export function Gallery({ cards }: { cards: GalleryCard[] }) {
  const { t, dir } = useMessages();
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => cards.filter((c) => c.search.includes(term.trim().toLowerCase())), [cards, term]);
  const scrollToCard = (index: number) => {
    const el = track.current;
    const card = el?.children[index] as HTMLElement | undefined;
    if (!el || !card) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Right to left, the track starts at its right edge and scrolls to negative positions.
    const rtl = dir === 'rtl';
    const left = card.offsetLeft - el.offsetLeft + (rtl ? card.offsetWidth - el.offsetWidth : 0);
    el.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  };
  const onScroll = () => {
    const el = track.current;
    const first = el?.children[0] as HTMLElement | undefined;
    if (!el || !first) return;
    setPage(Math.round(Math.abs(el.scrollLeft) / Math.max(1, first.offsetWidth)));
  };
  return (
    <div className="dv-stack">
      <div className="dv-field">
        <Label htmlFor="dest-search">{t('home.search.label')}</Label>
        <SearchInput id="dest-search" placeholder={t('home.search.placeholder')} value={term} onChange={(e) => setTerm(e.target.value)} />
      </div>
      <p role="status" className="dv-muted">
        {shown.length === 0 ? t('home.search.none') : ''}
      </p>
      <div className="dv-gallery">
        <div className="dv-gallery__track" role="region" aria-label={t('home.gallery.label')} tabIndex={0} ref={track} onScroll={onScroll}>
          {shown.map((c) => (
            <a key={c.code} className="dv-card dv-gallery__card" href={c.href}>
              {c.body}
            </a>
          ))}
        </div>
        {shown.length > 1 ? (
          <div className="dv-gallery__dots">
            {shown.map((c, i) => (
              <button key={c.code} type="button" className="dv-gallery__dot" aria-label={t('home.gallery.dot', { n: i + 1 })} aria-current={i === page ? 'true' : undefined} onClick={() => scrollToCard(i)} />
            ))}
          </div>
        ) : null}
      </div>
      <noscript>
        <Text size="sm" muted>
          {t('home.dest.lead')}
        </Text>
      </noscript>
    </div>
  );
}
