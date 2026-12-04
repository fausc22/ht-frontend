import createClient from 'openapi-fetch';
import type { paths } from './generated/schema';

export interface ApiClientOptions {
  /**
   * Empty in the browser: requests go to `/api/v1/...` on the page origin. Tests give it an
   * absolute origin because Node cannot resolve relative URLs. Never a backend address.
   */
  baseUrl?: string;
  fetch?: (request: Request) => Promise<Response>;
}

/**
 * Typed client for the HTTP contract. The generated `paths` already include `/api/v1`, so the
 * prefix is never repeated here. It holds configuration only, no per-request state, and it is
 * meant for Client Components: Server Components need their own origin and cookie strategy.
 */
export function createApiClient(options: ApiClientOptions = {}) {
  return createClient<paths>({
    baseUrl: options.baseUrl ?? '',
    // Same-origin session cookies (HttpOnly, managed by the backend) travel automatically.
    // No tokens are read, stored or attached here.
    credentials: 'same-origin',
    // Resolved on each call so tests and polyfills can replace `fetch`.
    fetch: options.fetch ?? ((request) => globalThis.fetch(request)),
  });
}

export const apiClient = createApiClient();
