import { delay, http, HttpResponse } from 'msw';
import type { components } from '../../src/lib/api/generated/schema';

type HealthLive = components['schemas']['HealthLive'];
type ProblemDetails = components['schemas']['ProblemDetails'];

const HEALTH_PATH = '*/api/v1/health/live';
const SAMPLE_REQUEST_ID = '0b9f0f7e-65a0-4d57-9a6e-5a6f2c1d3e4f';

/** Healthy liveness response matching `HealthLive` in `contracts/openapi.json`. */
export function healthOkHandler() {
  const body: HealthLive = { status: 'ok' };
  return http.get(HEALTH_PATH, () =>
    HttpResponse.json(body, {
      status: 200,
      headers: { 'X-Request-ID': SAMPLE_REQUEST_ID },
    }),
  );
}

/** Simulates a slow backend response so the loading state can be observed before settling. */
export function healthDelayedHandler(delayMs = 1_500) {
  const body: HealthLive = { status: 'ok' };
  return http.get(HEALTH_PATH, async () => {
    await delay(delayMs);
    return HttpResponse.json(body, {
      status: 200,
      headers: { 'X-Request-ID': SAMPLE_REQUEST_ID },
    });
  });
}

/** RFC 9457 Problem Details error matching `ProblemDetails` in `contracts/openapi.json`. */
export function healthProblemHandler() {
  const body: ProblemDetails = {
    type: '/problems/internal_error',
    title: 'Internal Server Error',
    status: 500,
    code: 'internal_error',
    requestId: SAMPLE_REQUEST_ID,
  };
  return http.get(HEALTH_PATH, () =>
    HttpResponse.json(body, {
      status: 500,
      headers: {
        'Content-Type': 'application/problem+json',
        'X-Request-ID': SAMPLE_REQUEST_ID,
      },
    }),
  );
}

/** Network failure (connection refused / offline). */
export function healthNetworkErrorHandler() {
  return http.get(HEALTH_PATH, () => HttpResponse.error());
}
