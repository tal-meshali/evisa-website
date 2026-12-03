import { timingSafeEqual } from 'node:crypto';
import { drainOutbox } from '@/lib/outbox';

/**
 * For a scheduler: POST with `Authorization: Bearer <JOBS_SECRET>` sends the order emails that are waiting.
 * Without JOBS_SECRET in the environment the route does not exist.
 */
export async function POST(request: Request) {
  const secret = process.env.JOBS_SECRET;
  if (!secret || secret.length < 16) return new Response('Not found', { status: 404 });
  const given = Buffer.from(request.headers.get('authorization') ?? '');
  const wanted = Buffer.from(`Bearer ${secret}`);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return new Response('Not found', { status: 404 });
  const result = await drainOutbox(50);
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
