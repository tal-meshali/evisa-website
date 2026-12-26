/** Config text that reached us in English only (labels and message templates stored with a request), in the visitor's language. */
import 'server-only';
import { hebrewFor } from '@evisa/countries';
import type { Messages } from '@/messages';

export function knownText(m: Messages, english: string): string {
  return m.loc({ en: english, he: hebrewFor(english) });
}
