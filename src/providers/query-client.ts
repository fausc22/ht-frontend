import { QueryClient } from '@tanstack/react-query';
import { retryDelayFor, shouldRetryQuery } from '@/lib/api/retry';

/**
 * Creates the default client. One instance per browser session and never a module
 * singleton, so server renders never share cache between requests.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetryQuery,
        retryDelay: retryDelayFor,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
