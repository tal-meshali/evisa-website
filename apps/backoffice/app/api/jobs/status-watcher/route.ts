import { timingSafeEqual } from 'node:crypto';
import { runStatusWatcherOnce } from '@/lib/status-watcher';

export const dynamic = 'force-dynamic';

/**
 * For a scheduler (cron): POST with `Authorization: Bearer <JOBS_SECRET>` reads the agency mailbox once and
 * applies the government's status emails. Without JOBS_SECRET in the environment the route does not exist.
 * The answer holds counts only.
 */
export async function POST(request: Request) {
  const secret = process.env.JOBS_SECRET;
  if (!secret || secret.length < 16) return new Response('Not found', { status: 404 });
  const given = Buffer.from(request.headers.get('authorization') ?? '');
  const wanted = Buffer.from(`Bearer ${secret}`);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return new Response('Not found', { status: 404 });
  const result = await runStatusWatcherOnce();
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
