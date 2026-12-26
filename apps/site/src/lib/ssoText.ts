import type { Messages } from '@/messages';
import { ssoProviders } from './sso.config';

/** "Google or Apple" for the sentences that offer the providers; empty when none is configured. */
export function ssoNames({ formatListOr }: Messages, env: Record<string, string | undefined> = process.env): string {
  return formatListOr(ssoProviders(env).map((p) => p.name));
}
