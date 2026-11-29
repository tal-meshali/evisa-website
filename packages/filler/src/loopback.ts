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

/**
 * Domains that resolve to a loopback or private address for every name under them (wildcard DNS
 * services used for local development). A live target may not name them or anything below them.
 */
export const LOOPBACK_ALIAS_DOMAINS = [
  'localtest.me',
  'lvh.me',
  'vcap.me',
  'fuf.me',
  'lacolhost.com',
  'traefik.me',
  'localhost.direct',
  'nip.io',
  'sslip.io',
  'xip.io',
  'nip.direct',
] as const;

/** Special-use and private suffixes (RFC 6761, 6762, 8375 and common internal names). */
const NON_PUBLIC_SUFFIXES = [
  'localhost', 'localdomain', 'local', 'internal', 'intranet', 'corp', 'home', 'lan', 'private',
  'test', 'example', 'invalid', 'onion', 'arpa', 'home.arpa', 'alt',
];

/**
 * True only for a host that is plainly a public DNS name: at least two labels, a top-level label of
 * letters (or punycode), no IP literal in any notation (dotted, decimal, hex, octal, short, IPv6),
 * not `localhost` or a `*.localhost`/special-use name, not a known loopback-alias domain, and no label
 * that spells an IP address (`127-0-0-1`, `a.10.0.0.1.example.com`). No DNS lookup is made: a name that
 * passes may still resolve anywhere, which is why a live target also needs a person's review.
 */
export function isPublicDnsName(host: string): boolean {
  const h = host.trim().toLowerCase();
  if (h !== host || !/^[a-z0-9.-]+$/.test(h)) return false;
  const labels = h.split('.');
  if (labels.length < 2 || labels.some((l) => l === '' || l.length > 63 || l.startsWith('-') || l.endsWith('-'))) return false;
  const tld = labels.at(-1) as string;
  if (!/^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(tld)) return false;
  if (labels.includes('localhost') || labels.some((l) => l.startsWith('localhost'))) return false;
  if (NON_PUBLIC_SUFFIXES.some((s) => h === s || h.endsWith(`.${s}`))) return false;
  if (LOOPBACK_ALIAS_DOMAINS.some((d) => h === d || h.endsWith(`.${d}`))) return false;
  // an IP address hidden in the name: four numeric labels in a row, a dashed IP, or a hex/octal label
  for (let i = 0; i + 3 < labels.length; i++) if (labels.slice(i, i + 4).every((l) => /^\d{1,3}$/.test(l))) return false;
  if (labels.some((l) => /^\d{1,3}(-\d{1,3}){3}$/.test(l) || /^0x[0-9a-f]+$/.test(l))) return false;
  return true;
}
