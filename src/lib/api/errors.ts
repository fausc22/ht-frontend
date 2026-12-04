import { z } from 'zod';

/**
 * How a failed request is classified. TanStack Query only sees `ApiError`, so every
 * failure keeps what is useful for diagnosis and nothing that is unsafe to show.
 *
 * - `http`: the server answered with a non-2xx status (Problem Details when it is well formed).
 * - `network`: no HTTP answer at all (offline, refused connection, DNS).
 * - `timeout`: no answer within the time limit set by the caller.
 * - `cancelled`: the caller aborted the request (for example TanStack Query unmounting).
 * - `invalid_response`: a 2xx answer that is not what the contract promises (HTML, bad JSON).
 */
export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'cancelled' | 'invalid_response';

export const REQUEST_ID_HEADER = 'X-Request-ID';

const REQUEST_ID_PATTERN = /^[A-Za-z0-9-]{1,64}$/;

const fieldErrorSchema = z.object({ path: z.string(), message: z.string() });

/**
 * RFC 9457 Problem Details as produced by the backend. Unknown extra keys are dropped and an
 * unknown `code` is accepted: a newer backend must not break an older frontend.
 */
const problemDetailsSchema = z.object({
  type: z.string().optional(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  instance: z.string().optional(),
  code: z.string().optional(),
  requestId: z.string().optional(),
  errors: z.array(fieldErrorSchema).optional().catch(undefined),
});

export type ApiProblem = z.infer<typeof problemDetailsSchema>;
export type ApiFieldError = z.infer<typeof fieldErrorSchema>;

export interface ApiErrorInit {
  kind: ApiErrorKind;
  status?: number | undefined;
  problem?: ApiProblem | undefined;
  requestId?: string | undefined;
  retryAfterMs?: number | undefined;
  cause?: unknown;
}

const MESSAGES_BY_CODE: Readonly<Record<string, string>> = {
  bad_request: 'La solicitud no es válida.',
  unauthorized: 'Tu sesión no es válida o expiró.',
  forbidden: 'No tenés permiso para realizar esta acción.',
  not_found: 'No se encontró el recurso solicitado.',
  conflict: 'La operación entra en conflicto con el estado actual.',
  payload_too_large: 'Los datos enviados superan el tamaño permitido.',
  validation_failed: 'Hay datos que no superan la validación.',
  too_many_requests: 'Hiciste demasiadas solicitudes. Probá de nuevo en unos instantes.',
  internal_error: 'El servidor tuvo un problema inesperado.',
  service_unavailable: 'El servicio no está disponible por el momento.',
};

/** Statuses that, without Problem Details, mean "nothing useful is answering behind the proxy". */
const GATEWAY_STATUSES: ReadonlySet<number> = new Set([500, 502, 503, 504]);

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | undefined;
  readonly problem: ApiProblem | undefined;
  /** Correlation id: from the Problem Details body or, failing that, from `X-Request-ID`. */
  readonly requestId: string | undefined;
  readonly retryAfterMs: number | undefined;

  constructor(init: ApiErrorInit) {
    super(
      init.status === undefined
        ? `API error: ${init.kind}`
        : `API error: ${init.kind} ${init.status}`,
      init.cause === undefined ? {} : { cause: init.cause },
    );
    this.name = 'ApiError';
    this.kind = init.kind;
    this.status = init.status;
    this.problem = init.problem;
    this.requestId = init.requestId;
    this.retryAfterMs = init.retryAfterMs;
  }

  get code(): string | undefined {
    return this.problem?.code;
  }

  get fieldErrors(): readonly ApiFieldError[] {
    return this.problem?.errors ?? [];
  }

  /**
   * True when the HTTP process did not really answer: no connection, a timeout, or a gateway
   * failure without Problem Details (what Next.js returns when Express is down). A 500 that carries
   * Problem Details means the backend did answer, so it is not "unavailable".
   */
  get isUnavailable(): boolean {
    if (this.kind === 'network' || this.kind === 'timeout') {
      return true;
    }

    return (
      this.kind === 'http' &&
      this.problem === undefined &&
      this.status !== undefined &&
      GATEWAY_STATUSES.has(this.status)
    );
  }

  /** Message for the user. Never includes server text, stack traces or response bodies. */
  get userMessage(): string {
    switch (this.kind) {
      case 'network':
        return 'No se pudo conectar con el servidor.';
      case 'timeout':
        return 'El servidor tardó demasiado en responder.';
      case 'cancelled':
        return 'La solicitud fue cancelada.';
      case 'invalid_response':
        return 'El servidor devolvió una respuesta inesperada.';
      case 'http': {
        const byCode = this.code === undefined ? undefined : MESSAGES_BY_CODE[this.code];
        if (byCode !== undefined) {
          return byCode;
        }

        return this.status === undefined
          ? 'El servidor respondió con un error.'
          : `El servidor respondió con un error (HTTP ${this.status}).`;
      }
    }
  }
}

/** Accepts only short, plain identifiers so a hostile value can never reach the screen. */
function safeRequestId(value: unknown): string | undefined {
  return typeof value === 'string' && REQUEST_ID_PATTERN.test(value) ? value : undefined;
}

/** Parses `Retry-After`: delay in seconds or an HTTP date. Returns milliseconds, or undefined. */
export function parseRetryAfter(
  value: string | null,
  now: number = Date.now(),
): number | undefined {
  if (value === null) {
    return undefined;
  }

  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed) * 1000;
  }

  const date = Date.parse(trimmed);
  return Number.isNaN(date) ? undefined : Math.max(0, date - now);
}

/** Converts a non-2xx response (body already read by openapi-fetch) into an `ApiError`. */
export function errorFromResponse(body: unknown, response: Response): ApiError {
  const parsed = problemDetailsSchema.safeParse(body);
  const problem = parsed.success ? parsed.data : undefined;

  return new ApiError({
    kind: 'http',
    status: response.status,
    problem,
    requestId:
      safeRequestId(problem?.requestId) ?? safeRequestId(response.headers.get(REQUEST_ID_HEADER)),
    retryAfterMs: parseRetryAfter(response.headers.get('Retry-After')),
  });
}

/** Classifies anything thrown while sending a request or reading its body. */
export function normalizeThrown(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  const name =
    typeof error === 'object' && error !== null && 'name' in error ? error.name : undefined;

  if (name === 'TimeoutError') {
    return new ApiError({ kind: 'timeout', cause: error });
  }

  if (name === 'AbortError') {
    return new ApiError({ kind: 'cancelled', cause: error });
  }

  // `fetch` rejects with TypeError when there is no HTTP answer at all.
  if (error instanceof TypeError) {
    return new ApiError({ kind: 'network', cause: error });
  }

  // JSON that cannot be parsed, or anything else that is not a transport failure.
  return new ApiError({ kind: 'invalid_response', cause: error });
}
