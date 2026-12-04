import { ApiError, errorFromResponse, normalizeThrown } from './errors';

interface ApiResult<T> {
  data?: T | undefined;
  error?: unknown;
  response: Response;
}

/**
 * Runs one typed `apiClient` call and returns its data or throws an `ApiError`, which is what
 * TanStack Query expects from a query function. The call itself stays visible at the call site:
 *
 *     request(() => apiClient.GET('/api/v1/health/live', { signal }))
 */
export async function request<T>(send: () => Promise<ApiResult<T>>): Promise<T> {
  let result: ApiResult<T>;
  try {
    result = await send();
  } catch (error) {
    throw normalizeThrown(error);
  }

  const { data, error, response } = result;

  if (!response.ok) {
    throw errorFromResponse(error, response);
  }

  if (data === undefined) {
    throw new ApiError({
      kind: 'invalid_response',
      status: response.status,
      requestId: response.headers.get('X-Request-ID') ?? undefined,
    });
  }

  return data;
}

/** Combines the caller's cancellation signal with a time limit. */
export function withTimeout(signal: AbortSignal | undefined, timeoutMs: number): AbortSignal {
  const timeout = AbortSignal.timeout(timeoutMs);
  return signal === undefined ? timeout : AbortSignal.any([signal, timeout]);
}
