import { expect, test, type Page } from '@playwright/test';
import { fulfillProblem, HEALTH_URL, mockHealthAvailable, REQUEST_ID } from './helpers';

// SIMULATED backend: every response below is fabricated with `page.route`.
// The real integration with the Express backend lives in `npm run test:integration`.

/** Console and page errors, ignoring the browser's own log of an intentionally failed request. */
function watchRuntimeErrors(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    const isIntentionalNetworkLog = /Failed to load resource|net::ERR_/.test(message.text());
    if ((message.type() === 'error' || message.type() === 'warning') && !isIntentionalNetworkLog) {
      problems.push(`console.${message.type()}: ${message.text()}`);
    }
  });
  return problems;
}

test.describe('backend connection (simulated responses)', () => {
  test('renders "Verificando conexión" on the server, before any request', async ({ request }) => {
    const html = await (await request.get('/')).text();

    expect(html).toContain('Verificando conexión');
    expect(html).not.toContain('Backend disponible');
  });

  test('shows the backend as available using a same-origin relative request', async ({ page }) => {
    const problems = watchRuntimeErrors(page);
    await mockHealthAvailable(page);

    const healthRequest = page.waitForRequest('**/api/v1/health/live');
    await page.goto('/');
    const request = await healthRequest;

    const url = new URL(request.url());
    expect(url.origin).toBe(new URL(page.url()).origin);
    expect(url.pathname).toBe('/api/v1/health/live');
    expect(request.method()).toBe('GET');
    expect(request.headers()['authorization']).toBeUndefined();

    await expect(page.getByText('Backend disponible')).toBeVisible();
    await expect(
      page.getByText(/solo refleja que el proceso HTTP del backend responde/),
    ).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('shows the backend as unavailable when the connection fails', async ({ page }) => {
    const problems = watchRuntimeErrors(page);
    await page.route(HEALTH_URL, (route) => route.abort('connectionrefused'));

    await page.goto('/');

    await expect(page.getByText('Backend no disponible')).toBeVisible();
    await expect(page.getByText('No se pudo conectar con el servidor.')).toBeVisible();
    // The rest of the screen keeps working with the backend down.
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Abrir confirmación' })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('shows the backend as unavailable when the proxy answers with an HTML 502', async ({
    page,
  }) => {
    await page.route(HEALTH_URL, (route) =>
      route.fulfill({
        status: 502,
        contentType: 'text/html',
        body: '<html>internal gateway details</html>',
      }),
    );

    await page.goto('/');

    await expect(page.getByText('Backend no disponible')).toBeVisible();
    await expect(page.getByText('internal gateway details')).toHaveCount(0);
  });

  test('shows a response error with the request id for a Problem Details answer', async ({
    page,
  }) => {
    await page.route(HEALTH_URL, (route) => fulfillProblem(route, 500, 'internal_error'));

    await page.goto('/');

    await expect(page.getByText('Error de respuesta')).toBeVisible();
    await expect(page.getByText('El servidor tuvo un problema inesperado.')).toBeVisible();
    await expect(page.getByText(REQUEST_ID)).toBeVisible();
  });

  test('checks again on demand and recovers', async ({ page }) => {
    let calls = 0;
    await page.route(HEALTH_URL, (route) => {
      calls += 1;
      return calls === 1
        ? fulfillProblem(route, 403, 'forbidden')
        : route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ status: 'ok' }),
          });
    });

    await page.goto('/');
    await expect(page.getByText('Error de respuesta')).toBeVisible();

    await page.getByRole('button', { name: 'Volver a comprobar' }).click();

    await expect(page.getByText('Backend disponible')).toBeVisible();
    expect(calls).toBe(2);
  });

  test('does not poll in the background', async ({ page }) => {
    let calls = 0;
    await page.route(HEALTH_URL, (route) => {
      calls += 1;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'ok' }),
      });
    });

    await page.goto('/');
    await expect(page.getByText('Backend disponible')).toBeVisible();
    await page.waitForTimeout(2_000);

    expect(calls).toBe(1);
  });

  test('stays usable on mobile without horizontal scroll while unavailable', async ({ page }) => {
    await page.route(HEALTH_URL, (route) => route.abort('connectionrefused'));
    await page.setViewportSize({ width: 375, height: 800 });

    await page.goto('/');
    await expect(page.getByText('Backend no disponible')).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
