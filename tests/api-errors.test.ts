import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api/client';
import { ApiError, normalizeThrown, parseRetryAfter } from '@/lib/api/errors';
import { request, withTimeout } from '@/lib/api/request';
import { htmlResponse, jsonResponse, problemResponse, REQUEST_ID, stubFetch } from './helpers/http';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const callHealth = (signal?: AbortSignal) =>
  request(() => apiClient.GET('/api/v1/health/live', signal ? { signal } : {}));

async function failure(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    return error as ApiError;
  }
  throw new Error('Expected the request to fail');
}

describe('successful responses', () => {
  it('returns the typed body', async () => {
    stubFetch(() => jsonResponse({ status: 'ok' }));

    await expect(callHealth()).resolves.toEqual({ status: 'ok' });
  });

  it('rejects a 2xx answer that is not JSON as an invalid response', async () => {
    stubFetch(() => new Response('<html>proxy page</html>', { status: 200 }));

    const error = await failure(callHealth());

    expect(error.kind).toBe('invalid_response');
    expect(error.userMessage).toBe('El servidor devolvió una respuesta inesperada.');
    expect(error.userMessage).not.toContain('proxy page');
  });

  it('rejects an empty 2xx body as an invalid response', async () => {
    stubFetch(() => new Response(null, { status: 204 }));

    expect((await failure(callHealth())).kind).toBe('invalid_response');
  });
});

describe('Problem Details (RFC 9457)', () => {
  it('keeps type, title, status, detail, code, requestId and field errors', async () => {
    const errors = [{ path: 'query.page', message: 'Invalid' }];
    stubFetch(() =>
      problemResponse(422, 'validation_failed', {
        detail: 'The request failed validation.',
        errors,
      }),
    );

    const error = await failure(callHealth());

    expect(error.kind).toBe('http');
    expect(error.status).toBe(422);
    expect(error.code).toBe('validation_failed');
    expect(error.requestId).toBe(REQUEST_ID);
    expect(error.problem).toMatchObject({
      type: '/problems/validation_failed',
      title: 'Problem',
      status: 422,
      detail: 'The request failed validation.',
    });
    expect(error.fieldErrors).toEqual(errors);
    expect(error.isUnavailable).toBe(false);
  });

  it.each([
    ['unauthorized', 401, 'Tu sesión no es válida o expiró.'],
    ['forbidden', 403, 'No tenés permiso para realizar esta acción.'],
    ['too_many_requests', 429, 'Hiciste demasiadas solicitudes. Probá de nuevo en unos instantes.'],
    ['internal_error', 500, 'El servidor tuvo un problema inesperado.'],
  ])('shows a Spanish message for %s', async (code, status, message) => {
    stubFetch(() => problemResponse(status, code, { detail: 'Internal english detail.' }));

    const error = await failure(callHealth());

    expect(error.userMessage).toBe(message);
    expect(error.userMessage).not.toContain('english');
  });

  it('treats a 500 with Problem Details as an answer, not as unavailability', async () => {
    stubFetch(() => problemResponse(500, 'internal_error'));

    expect((await failure(callHealth())).isUnavailable).toBe(false);
  });

  it('accepts an unknown code without breaking', async () => {
    stubFetch(() => problemResponse(418, 'brand_new_code'));

    const error = await failure(callHealth());

    expect(error.code).toBe('brand_new_code');
    expect(error.userMessage).toBe('El servidor respondió con un error (HTTP 418).');
  });

  it('ignores malformed field errors instead of failing', async () => {
    stubFetch(() => problemResponse(422, 'validation_failed', { errors: 'nope' }));

    const error = await failure(callHealth());

    expect(error.code).toBe('validation_failed');
    expect(error.fieldErrors).toEqual([]);
  });
});

describe('errors without Problem Details', () => {
  it('turns an HTML gateway page into an unavailable backend without exposing the body', async () => {
    stubFetch(() => htmlResponse(502, '<html>secret stack trace</html>'));

    const error = await failure(callHealth());

    expect(error.kind).toBe('http');
    expect(error.status).toBe(502);
    expect(error.problem).toBeUndefined();
    expect(error.isUnavailable).toBe(true);
    expect(error.userMessage).toBe('El servidor respondió con un error (HTTP 502).');
    expect(JSON.stringify(error.userMessage)).not.toContain('stack trace');
  });

  it('treats a plain 500 without Problem Details as unavailable', async () => {
    stubFetch(() => new Response('Internal Server Error', { status: 500 }));

    expect((await failure(callHealth())).isUnavailable).toBe(true);
  });

  it('does not call a 404 or 401 without Problem Details unavailable', async () => {
    stubFetch(() => new Response('{"message":"x"}', { status: 404 }));

    const error = await failure(callHealth());

    expect(error.isUnavailable).toBe(false);
    expect(error.problem).toBeUndefined();
  });

  it('handles an empty error body', async () => {
    stubFetch(() => new Response(null, { status: 503 }));

    const error = await failure(callHealth());

    expect(error.status).toBe(503);
    expect(error.isUnavailable).toBe(true);
  });
});

describe('transport failures', () => {
  it('classifies a failed fetch as a network error', async () => {
    stubFetch(() => {
      throw new TypeError('Failed to fetch');
    });

    const error = await failure(callHealth());

    expect(error.kind).toBe('network');
    expect(error.isUnavailable).toBe(true);
    expect(error.userMessage).toBe('No se pudo conectar con el servidor.');
  });

  it('classifies a caller abort as cancelled', async () => {
    const controller = new AbortController();
    stubFetch(
      (request) =>
        new Promise<Response>((_resolve, reject) => {
          request.signal.addEventListener('abort', () => reject(request.signal.reason));
        }),
    );

    const pending = failure(callHealth(controller.signal));
    controller.abort();
    const error = await pending;

    expect(error.kind).toBe('cancelled');
    expect(error.isUnavailable).toBe(false);
  });

  it('classifies a time limit as a timeout', async () => {
    stubFetch(
      (request) =>
        new Promise<Response>((_resolve, reject) => {
          request.signal.addEventListener('abort', () => reject(request.signal.reason));
        }),
    );

    const error = await failure(
      request(() => apiClient.GET('/api/v1/health/live', { signal: withTimeout(undefined, 20) })),
    );

    expect(error.kind).toBe('timeout');
    expect(error.isUnavailable).toBe(true);
    expect(error.userMessage).toBe('El servidor tardó demasiado en responder.');
  });

  it('has safe messages for the kinds that carry no response', () => {
    expect(new ApiError({ kind: 'cancelled' }).userMessage).toBe('La solicitud fue cancelada.');
    expect(new ApiError({ kind: 'http' }).userMessage).toBe('El servidor respondió con un error.');
  });

  it('keeps an existing ApiError as is and wraps unknown failures', () => {
    const original = new ApiError({ kind: 'network' });

    expect(normalizeThrown(original)).toBe(original);
    expect(normalizeThrown(new Error('boom')).kind).toBe('invalid_response');
    expect(normalizeThrown('boom').kind).toBe('invalid_response');
  });
});

describe('request id', () => {
  it('prefers the Problem Details requestId', async () => {
    stubFetch(() =>
      problemResponse(
        409,
        'conflict',
        { requestId: 'from-body' },
        { 'X-Request-ID': 'from-header' },
      ),
    );

    expect((await failure(callHealth())).requestId).toBe('from-body');
  });

  it('falls back to the X-Request-ID header when the body has none', async () => {
    stubFetch(
      () =>
        new Response('<html>bad gateway</html>', {
          status: 502,
          headers: { 'X-Request-ID': REQUEST_ID },
        }),
    );

    expect((await failure(callHealth())).requestId).toBe(REQUEST_ID);
  });

  it('has no request id when neither source provides one', async () => {
    stubFetch(() => htmlResponse(502));

    expect((await failure(callHealth())).requestId).toBeUndefined();
  });

  it('never generates its own identifier', async () => {
    stubFetch(() => problemResponse(404, 'not_found'));

    const error = await failure(callHealth());

    expect(error.requestId).toBe(REQUEST_ID);
  });

  it('discards values that are not plain identifiers', async () => {
    stubFetch(() =>
      problemResponse(
        404,
        'not_found',
        { requestId: '<script>alert(1)</script>' },
        { 'X-Request-ID': 'a b' },
      ),
    );

    expect((await failure(callHealth())).requestId).toBeUndefined();
  });

  it('is available on invalid 2xx responses through the header', async () => {
    stubFetch(() => new Response(null, { status: 204, headers: { 'X-Request-ID': REQUEST_ID } }));

    expect((await failure(callHealth())).requestId).toBe(REQUEST_ID);
  });
});

describe('Retry-After', () => {
  it('parses seconds', () => {
    expect(parseRetryAfter('120')).toBe(120_000);
  });

  it('parses an HTTP date relative to now', () => {
    const now = Date.parse('2026-12-04T10:00:00Z');
    expect(parseRetryAfter('Fri, 04 Dec 2026 10:00:30 GMT', now)).toBe(30_000);
    expect(parseRetryAfter('Fri, 04 Dec 2026 09:00:00 GMT', now)).toBe(0);
  });

  it('ignores missing or malformed values', () => {
    expect(parseRetryAfter(null)).toBeUndefined();
    expect(parseRetryAfter('soon')).toBeUndefined();
  });

  it('is kept on the error when the server sends it', async () => {
    stubFetch(() => problemResponse(503, 'service_unavailable', {}, { 'Retry-After': '7' }));

    expect((await failure(callHealth())).retryAfterMs).toBe(7000);
  });
});
