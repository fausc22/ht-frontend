import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BackendStatus } from '@/features/system/components/backend-status';
import { healthLiveQueryOptions } from '@/features/system/queries/health-live';
import { systemKeys } from '@/features/system/queries/keys';
import { shouldRetryQuery } from '@/lib/api/retry';
import { htmlResponse, jsonResponse, problemResponse, REQUEST_ID, stubFetch } from './helpers/http';

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderStatus() {
  // Same retry policy as production, without waiting for the back-off.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: shouldRetryQuery, retryDelay: 0 } },
  });

  render(
    <QueryClientProvider client={client}>
      <BackendStatus />
    </QueryClientProvider>,
  );

  return client;
}

describe('health query', () => {
  it('uses a hierarchical key and does not poll', () => {
    expect(systemKeys.healthLive()).toEqual(['system', 'health', 'live']);
    expect(healthLiveQueryOptions.queryKey).toEqual(['system', 'health', 'live']);
    expect(healthLiveQueryOptions).not.toHaveProperty('refetchInterval');
  });
});

describe('BackendStatus', () => {
  it('shows the checking state while the request is in flight', async () => {
    stubFetch(() => new Promise<Response>(() => undefined));

    renderStatus();

    expect(await screen.findByText('Verificando conexión')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /volver a comprobar/i })).toBeInTheDocument();
  });

  it('shows the available state when the health endpoint answers ok', async () => {
    const fetchMock = stubFetch(() => jsonResponse({ status: 'ok' }));

    renderStatus();

    expect(await screen.findByText('Backend disponible')).toBeInTheDocument();
    const request = fetchMock.mock.calls[0]?.[0] as Request;
    expect(new URL(request.url).pathname).toBe('/api/v1/health/live');
  });

  it('states what the indicator does not guarantee', async () => {
    stubFetch(() => jsonResponse({ status: 'ok' }));

    renderStatus();
    await screen.findByText('Backend disponible');

    expect(
      screen.getByText(/solo refleja que el proceso HTTP del backend responde/i),
    ).toBeVisible();
    expect(screen.getByText(/MySQL/)).toBeVisible();
  });

  it('shows the unavailable state when there is no connection, after one retry', async () => {
    const fetchMock = stubFetch(() => {
      throw new TypeError('Failed to fetch');
    });

    renderStatus();

    expect(await screen.findByText('Backend no disponible')).toBeInTheDocument();
    expect(screen.getByText('No se pudo conectar con el servidor.')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows the unavailable state for a gateway page without Problem Details', async () => {
    stubFetch(() => htmlResponse(502, '<html>internal gateway details</html>'));

    renderStatus();

    expect(await screen.findByText('Backend no disponible')).toBeInTheDocument();
    expect(screen.queryByText(/internal gateway details/)).not.toBeInTheDocument();
  });

  it('shows a response error with the request id, without retrying a 4xx', async () => {
    const fetchMock = stubFetch(() => problemResponse(403, 'forbidden'));

    renderStatus();

    expect(await screen.findByText('Error de respuesta')).toBeInTheDocument();
    expect(screen.getByText('No tenés permiso para realizar esta acción.')).toBeInTheDocument();
    expect(screen.getByText(REQUEST_ID)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('treats an unexpected 2xx body as a response error', async () => {
    stubFetch(() => jsonResponse({ status: 'degraded' }));

    renderStatus();

    expect(await screen.findByText('Error de respuesta')).toBeInTheDocument();
    expect(screen.getByText('El servidor devolvió una respuesta inesperada.')).toBeInTheDocument();
  });

  it('checks again when the button is pressed and recovers', async () => {
    let healthy = false;
    const fetchMock = stubFetch(() =>
      healthy ? jsonResponse({ status: 'ok' }) : problemResponse(403, 'forbidden'),
    );
    const user = userEvent.setup();

    renderStatus();
    await screen.findByText('Error de respuesta');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    healthy = true;
    await user.click(screen.getByRole('button', { name: /volver a comprobar/i }));

    expect(await screen.findByText('Backend disponible')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not poll on its own', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const fetchMock = stubFetch(() => jsonResponse({ status: 'ok' }));

      renderStatus();
      await screen.findByText('Backend disponible');
      await vi.advanceTimersByTimeAsync(5 * 60_000);

      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    } finally {
      vi.useRealTimers();
    }
  });
});
