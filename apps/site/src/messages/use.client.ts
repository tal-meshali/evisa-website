'use client';

/** `useMessages()` in the browser and when client components are rendered to HTML. The root layout provides it. */
import { createContext, createElement, useContext, type ReactNode } from 'react';
import { asLocale, DEFAULT_LOCALE, type Locale } from '@/i18n/locale';
import { messagesFor, type Messages } from './index';

const LocaleContext = createContext<Locale | null>(null);

export function MessagesProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return createElement(LocaleContext.Provider, { value: locale }, children);
}

export function useMessages(): Messages {
  const locale = useContext(LocaleContext);
  // Outside the layout (global-error.tsx) the page's own language still stands on <html>.
  return messagesFor(locale ?? (typeof document === 'undefined' ? undefined : asLocale(document.documentElement.lang)) ?? DEFAULT_LOCALE);
}
