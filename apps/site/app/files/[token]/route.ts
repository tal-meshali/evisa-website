import { serveSignedFile } from '@/lib/files';

/** `/files/<token>`: the path form of a signed link. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  return serveSignedFile((await params).token);
}
