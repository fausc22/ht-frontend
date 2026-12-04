import { vi } from 'vitest';

export const REQUEST_ID = '0b9f0f7e-65a0-4d57-9a6e-5a6f2c1d3e4f';

export function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'X-Request-ID': REQUEST_ID },
    ...init,
  });
}

/** Mirrors the backend: `application/problem+json` with the code, requestId and errors extensions. */
export function problemResponse(
  status: number,
  code: string,
  extra: Record<string, unknown> = {},
  headers: Record<string, string> = {},
): Response {
  return new Response(
    JSON.stringify({
      type: `/problems/${code}`,
      title: 'Problem',
      status,
      code,
      requestId: REQUEST_ID,
      ...extra,
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/problem+json',
        'X-Request-ID': REQUEST_ID,
        ...headers,
      },
    },
  );
}

export function htmlResponse(status: number, body = '<html><body>Bad Gateway</body></html>') {
  return new Response(body, { status, headers: { 'Content-Type': 'text/html' } });
}

/** Replaces the global `fetch` for one test and returns the mock for assertions. */
export function stubFetch(
  implementation: (request: Request) => Promise<Response> | Response,
): ReturnType<typeof vi.fn> {
  const mock = vi.fn(async (input: Request) => implementation(input));
  vi.stubGlobal('fetch', mock);
  return mock;
}
