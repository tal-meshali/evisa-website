/** `useMessages()` when a component renders as a server component (package.json "imports", condition react-server). */
import { use } from 'react';
import type { Messages } from './index';
import { getMessages } from './server';

export function useMessages(): Messages {
  return use(getMessages());
}
