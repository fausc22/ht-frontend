import { ApiError } from './errors';

export const MAX_QUERY_RETRIES = 1;
const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;

function isTransient(error: ApiError): boolean {
  if (error.kind === 'network' || error.kind === 'timeout') {
    return true;
  }

  return error.kind === 'http' && error.status !== undefined && error.status >= 500;
}

/**
 * Query retry policy. Only transient failures are retried (no connection, timeout, 5xx), and
 * only once. A 4xx (including 429), an invalid response or a cancellation never is: repeating
 * them cannot change the outcome. Mutations are never retried automatically.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  return failureCount < MAX_QUERY_RETRIES && error instanceof ApiError && isTransient(error);
}

/** Honors `Retry-After` when the server sent one; otherwise exponential back-off. */
export function retryDelayFor(failureCount: number, error: unknown): number {
  if (error instanceof ApiError && error.retryAfterMs !== undefined) {
    return Math.min(error.retryAfterMs, MAX_DELAY_MS);
  }

  return Math.min(BASE_DELAY_MS * 2 ** failureCount, MAX_DELAY_MS);
}
