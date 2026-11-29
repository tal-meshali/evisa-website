/** Loopback checks shared by the target schema and the mock-only test helpers. No I/O. */

export const LOOPBACK_HOSTS = ['127.0.0.1', 'localhost'] as const;

/** True only for the two literal names. No DNS, no wildcards, no "localhost.example.com". */
export function isLoopbackHost(host: string): boolean {
  return (LOOPBACK_HOSTS as readonly string[]).includes(host.trim().toLowerCase());
}

/** Throws unless `url` is plain http on a loopback host. Returns the parsed URL. */
export function assertLoopbackUrl(url: string | URL): URL {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new Error('Refusing: not a URL');
  }
  if (u.protocol !== 'http:' || !isLoopbackHost(u.hostname) || u.username || u.password)
    throw new Error(`Refusing to contact ${u.protocol}//${u.hostname}: only http on 127.0.0.1 / localhost is allowed`);
  return u;
}
