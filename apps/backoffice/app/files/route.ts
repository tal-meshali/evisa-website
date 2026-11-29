/**
 * Serves a signed, 60-second file link issued by `issueDocumentLink` (the service logs every issue).
 * A staff session is required as well as the token. The answer is never cached. The optional `name` is a
 * neutral download name (`DV-20418-photo-1.jpg`); anything else is ignored.
 */
import { NextResponse, type NextRequest } from 'next/server';
import { NEUTRAL_FILE_NAME } from '@/lib/mapping';
import { readSignedFile } from '@/lib/services';
import { getSessionState } from '@/lib/session';

export const dynamic = 'force-dynamic';

const SAFE_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const plain = (status: number, text: string) => new NextResponse(text, { status, headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' } });

export async function GET(request: NextRequest) {
  const s = await getSessionState();
  if (s.state !== 'ok') return plain(401, 'Sign in first.');
  const token = request.nextUrl.searchParams.get('token') ?? '';
  if (!token || token.length > 4000) return plain(400, 'This link is not valid.');
  const r = await readSignedFile(token);
  if (!r.ok) return plain(r.reason === 'expired' ? 410 : 404, r.reason === 'expired' ? 'This link has expired.' : 'This link is not valid.');
  const name = request.nextUrl.searchParams.get('name');
  const type = r.contentType && SAFE_TYPES.has(r.contentType) ? r.contentType : 'application/octet-stream';
  const download = name && NEUTRAL_FILE_NAME.test(name) ? name : null;
  return new NextResponse(Buffer.from(r.bytes), {
    status: 200,
    headers: {
      'content-type': type,
      'content-length': String(r.bytes.byteLength),
      'content-disposition': download ? `attachment; filename="${download}"` : type === 'application/octet-stream' ? 'attachment' : 'inline',
      'cache-control': 'no-store, private',
      'x-content-type-options': 'nosniff',
      'x-robots-tag': 'noindex, nofollow',
      'referrer-policy': 'no-referrer',
    },
  });
}
