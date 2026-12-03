import { serveSignedFile } from '@/lib/files';

/** `/files?token=<token>`: the form `LocalDiskFileStore.signedUrl` issues. The token is opaque and expires in 60 seconds. */
export async function GET(request: Request) {
  return serveSignedFile(new URL(request.url).searchParams.get('token'));
}
