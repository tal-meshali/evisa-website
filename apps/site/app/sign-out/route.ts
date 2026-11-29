import { forbidden, sameOrigin, seeOther } from '@/lib/env';
import { signOut } from '@/lib/signin';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const headers = new Headers();
  for (const cookie of await signOut(request.headers)) headers.append('Set-Cookie', cookie);
  return seeOther('/', headers);
}
