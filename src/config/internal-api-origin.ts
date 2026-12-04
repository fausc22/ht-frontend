export const DEFAULT_INTERNAL_API_ORIGIN = 'http://127.0.0.1:3001';

const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost']);

/**
 * Resolves the private origin that `next.config.ts` uses to forward `/api/v1` to Express.
 *
 * It only accepts a loopback HTTP origin with an explicit port (no credentials, path, query
 * or fragment), so a misconfigured environment can never turn the rewrite into an open proxy.
 * It is read from the server environment (`INTERNAL_API_ORIGIN`), never from a request and
 * never from a `NEXT_PUBLIC_*` variable.
 */
export function resolveInternalApiOrigin(raw: string | undefined): string {
  const value = raw?.trim();
  if (value === undefined || value === '') {
    return DEFAULT_INTERNAL_API_ORIGIN;
  }

  const invalid = (reason: string) =>
    new Error(
      `Invalid INTERNAL_API_ORIGIN: ${reason}. Expected http://127.0.0.1:<port> or http://localhost:<port>.`,
    );

  if (value.includes('?') || value.includes('#')) {
    throw invalid('query strings and fragments are not allowed');
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw invalid('it is not a valid URL');
  }

  if (url.protocol !== 'http:') {
    throw invalid('only the http protocol is allowed');
  }

  if (!ALLOWED_HOSTS.has(url.hostname)) {
    throw invalid('only loopback hosts are allowed');
  }

  if (url.username !== '' || url.password !== '') {
    throw invalid('credentials are not allowed');
  }

  if (url.pathname !== '/') {
    throw invalid('a path is not allowed');
  }

  if (url.port === '') {
    throw invalid('an explicit port is required');
  }

  return url.origin;
}
