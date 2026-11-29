import { db } from '@/lib/data';
import { seeOther } from '@/lib/env';

/**
 * Serves a signed, 60-second file link issued by the service layer (decision downloads). The token carries
 * no personal data; the bytes go out exactly as stored.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const result = await db().fileStore.readSigned(token);
  // An expired or altered link: back to My trips, where the button issues a new one after the owner check.
  if (!result.ok) return seeOther('/trips?download=expired');
  const type = result.contentType ?? 'application/octet-stream';
  const extension = type === 'application/pdf' ? 'pdf' : type === 'image/jpeg' ? 'jpg' : type === 'image/png' ? 'png' : 'bin';
  return new Response(result.bytes as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': type,
      'Content-Length': String(result.bytes.byteLength),
      'Content-Disposition': `attachment; filename="government-document.${extension}"`,
      'Cache-Control': 'no-store, private',
      'X-Robots-Tag': 'noindex',
    },
  });
}
