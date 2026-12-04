import type { BrowserContext, Page, Route } from '@playwright/test';

export const HEALTH_URL = '**/api/v1/health/live';
export const REQUEST_ID = '0b9f0f7e-65a0-4d57-9a6e-5a6f2c1d3e4f';

/**
 * Simulated responses for the health endpoint. They keep the ordinary E2E suite deterministic
 * and independent of any process listening on the backend port. The real integration against
 * the actual backend is `npm run test:integration`.
 */
export async function mockHealthAvailable(page: Page): Promise<void> {
  await page.route(HEALTH_URL, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'X-Request-ID': REQUEST_ID },
      body: JSON.stringify({ status: 'ok' }),
    }),
  );
}

export function problemBody(status: number, code: string) {
  return JSON.stringify({
    type: `/problems/${code}`,
    title: 'Problem',
    status,
    code,
    requestId: REQUEST_ID,
  });
}

export function fulfillProblem(route: Route, status: number, code: string) {
  return route.fulfill({
    status,
    contentType: 'application/problem+json',
    headers: { 'X-Request-ID': REQUEST_ID },
    body: problemBody(status, code),
  });
}

/** Collects runtime problems (including React hydration errors) and foreign requests. */
export function watchPage(page: Page) {
  const problems: string[] = [];
  const foreignRequests: string[] = [];

  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      problems.push(`console.${message.type()}: ${message.text()}`);
    }
  });
  page.on('request', (request) => {
    const { hostname, protocol } = new URL(request.url());
    if (protocol.startsWith('http') && hostname !== '127.0.0.1') {
      foreignRequests.push(request.url());
    }
  });

  return { problems, foreignRequests };
}

export interface StoredPreferences {
  appearance?: 'light' | 'dark' | 'system';
  density?: 'normal' | 'compact';
  brand?: 'ht-semillas' | 'mahonega';
  resolved?: 'light' | 'dark';
}

/** Value of the visual-preferences cookie, as the app writes it. */
export function preferencesCookieValue(preferences: StoredPreferences): string {
  const appearance = preferences.appearance ?? 'light';
  return new URLSearchParams({
    appearance,
    density: preferences.density ?? 'normal',
    brand: preferences.brand ?? 'ht-semillas',
    resolved: preferences.resolved ?? (appearance === 'dark' ? 'dark' : 'light'),
  }).toString();
}

/** Seeds the visual-preferences cookie, as if the user had chosen them in a previous visit. */
export async function seedPreferences(
  context: BrowserContext,
  baseURL: string,
  preferences: StoredPreferences,
): Promise<void> {
  await context.addCookies([
    { name: 'erp-ui', value: preferencesCookieValue(preferences), url: baseURL },
  ]);
}

/** Reads the visual-preferences cookie the browser currently holds. */
export async function readPreferencesCookie(context: BrowserContext): Promise<URLSearchParams> {
  const cookie = (await context.cookies()).find((item) => item.name === 'erp-ui');
  return new URLSearchParams(cookie?.value ?? '');
}

/** Waits for hydration: the backend check is a client-side query. */
export async function waitForHydration(page: Page): Promise<void> {
  await page.getByText('Backend disponible').waitFor();
}

/** Picks an option of one of the visual preference groups (button-style radios). */
export async function choosePreference(page: Page, label: string): Promise<void> {
  await page.locator('label.ant-radio-button-wrapper').filter({ hasText: label }).click();
}
