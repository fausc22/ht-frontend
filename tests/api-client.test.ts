import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient, createApiClient } from '@/lib/api/client';
import { jsonResponse, stubFetch } from './helpers/http';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('typed API client', () => {
  it('calls the contract path on the page origin, without repeating /api/v1', async () => {
    const fetchMock = stubFetch(() => jsonResponse({ status: 'ok' }));

    const { data, response } = await apiClient.GET('/api/v1/health/live');

    const request = fetchMock.mock.calls[0]?.[0] as Request;
    const url = new URL(request.url);
    expect(url.origin).toBe(window.location.origin);
    expect(url.pathname).toBe('/api/v1/health/live');
    expect(request.method).toBe('GET');
    expect(response.status).toBe(200);
    expect(data).toEqual({ status: 'ok' });
  });

  it('sends same-origin credentials and never attaches tokens', async () => {
    const fetchMock = stubFetch(() => jsonResponse({ status: 'ok' }));

    await apiClient.GET('/api/v1/health/live');

    const request = fetchMock.mock.calls[0]?.[0] as Request;
    expect(request.credentials).toBe('same-origin');
    expect(request.headers.get('Authorization')).toBeNull();
    expect(request.headers.get('Cookie')).toBeNull();
  });

  it('passes the caller AbortSignal to the request', async () => {
    const controller = new AbortController();
    const fetchMock = stubFetch(() => jsonResponse({ status: 'ok' }));

    await apiClient.GET('/api/v1/health/live', { signal: controller.signal });
    const request = fetchMock.mock.calls[0]?.[0] as Request;
    expect(request.signal.aborted).toBe(false);

    controller.abort();
    expect(request.signal.aborted).toBe(true);
  });

  it('accepts an injected fetch and a base URL (used by tests only)', async () => {
    const inject = vi.fn(async (_request: Request) => jsonResponse({ status: 'ok' }));
    const client = createApiClient({ baseUrl: 'http://example.test', fetch: inject });

    await client.GET('/api/v1/health/live');

    const request = inject.mock.calls[0]?.[0];
    expect(request?.url).toBe('http://example.test/api/v1/health/live');
  });

  it('does not persist credentials in browser storage', async () => {
    stubFetch(() => jsonResponse({ status: 'ok' }));

    await apiClient.GET('/api/v1/health/live');

    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });
});
