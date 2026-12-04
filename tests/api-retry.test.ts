import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/errors';
import { retryDelayFor, shouldRetryQuery } from '@/lib/api/retry';
import { createQueryClient } from '@/providers/query-client';

const http = (status: number, retryAfterMs?: number) =>
  new ApiError({ kind: 'http', status, retryAfterMs });

describe('query retry policy', () => {
  it.each([
    ['network error', new ApiError({ kind: 'network' })],
    ['timeout', new ApiError({ kind: 'timeout' })],
    ['500', http(500)],
    ['503', http(503)],
  ])('retries a %s once', (_name, error) => {
    expect(shouldRetryQuery(0, error)).toBe(true);
    expect(shouldRetryQuery(1, error)).toBe(false);
  });

  it.each([
    ['400', http(400)],
    ['401', http(401)],
    ['403', http(403)],
    ['404', http(404)],
    ['409', http(409)],
    ['422', http(422)],
    ['429', http(429, 5000)],
    ['invalid response', new ApiError({ kind: 'invalid_response' })],
    ['cancellation', new ApiError({ kind: 'cancelled' })],
    ['unknown error', new Error('boom')],
  ])('never retries a %s', (_name, error) => {
    expect(shouldRetryQuery(0, error)).toBe(false);
  });

  it('uses exponential back-off by default', () => {
    expect(retryDelayFor(0, http(503))).toBe(1000);
    expect(retryDelayFor(1, http(503))).toBe(2000);
    expect(retryDelayFor(10, http(503))).toBe(30_000);
  });

  it('respects Retry-After, capped', () => {
    expect(retryDelayFor(0, http(503, 7000))).toBe(7000);
    expect(retryDelayFor(0, http(503, 10 * 60_000))).toBe(30_000);
  });
});

describe('default QueryClient behavior', () => {
  it('does not retry a 4xx query and keeps the error', async () => {
    const client = createQueryClient();
    const queryFn = vi.fn(async () => {
      throw http(404);
    });

    await expect(client.fetchQuery({ queryKey: ['t'], queryFn })).rejects.toBeInstanceOf(ApiError);

    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it('retries a transient failure exactly once', async () => {
    const client = new QueryClient({
      defaultOptions: {
        queries: { ...createQueryClient().getDefaultOptions().queries, retryDelay: 0 },
      },
    });
    const queryFn = vi.fn(async () => {
      throw new ApiError({ kind: 'network' });
    });

    await expect(client.fetchQuery({ queryKey: ['t'], queryFn })).rejects.toBeInstanceOf(ApiError);

    expect(queryFn).toHaveBeenCalledTimes(2);
  });

  it('never retries mutations', () => {
    expect(createQueryClient().getDefaultOptions().mutations?.retry).toBe(0);
  });
});
