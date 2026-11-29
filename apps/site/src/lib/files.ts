/** Serving a signed, 60-second file link issued by the service layer (decision downloads). */
import 'server-only';
import { db } from './data';
import { seeOther } from './env';

/**
 * The token carries no personal data; the bytes go out exactly as stored. An expired or altered link goes
 * back to My trips, where the download button issues a new one after the owner check.
 */
export async function serveSignedFile(token: string | null): Promise<Response> {
  if (!token || token.length > 2048) return seeOther('/trips?download=expired');
  const result = await db().fileStore.readSigned(token);
  if (!result.ok) return seeOther('/trips?download=expired');
  const type = result.contentType ?? 'application/octet-stream';
  const extension = ({ 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/heic': 'heic', 'image/webp': 'webp' } as Record<string, string>)[type] ?? 'bin';
  return new Response(result.bytes as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': type,
      'Content-Length': String(result.bytes.byteLength),
      'Content-Disposition': `attachment; filename="government-document.${extension}"`,
      'Cache-Control': 'no-store, private',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex',
    },
  });
}
