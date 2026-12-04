import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { request, withTimeout } from '@/lib/api/request';
import { systemKeys } from './keys';

export const HEALTH_TIMEOUT_MS = 5_000;

/** `GET /api/v1/health/live`: only says that the HTTP process answers (no MySQL, no business). */
export const healthLiveQueryOptions = queryOptions({
  queryKey: systemKeys.healthLive(),
  queryFn: async ({ signal }) => {
    const body = await request(() =>
      apiClient.GET('/api/v1/health/live', { signal: withTimeout(signal, HEALTH_TIMEOUT_MS) }),
    );

    // The contract promises `{ status: 'ok' }`; anything else is not a healthy answer.
    if (body.status !== 'ok') {
      throw new ApiError({ kind: 'invalid_response' });
    }

    return body;
  },
  // A health reading is only meaningful when fresh: never reuse it from cache. No polling.
  staleTime: 0,
});

export function useHealthLive() {
  return useQuery(healthLiveQueryOptions);
}
