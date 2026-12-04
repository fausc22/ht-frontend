import { expect, test } from '@playwright/test';
import { mockHealthAvailable, waitForHydration, watchPage } from './helpers';

test.describe('home page (visual lab)', () => {
  // Simulated backend: these tests verify the screen, not the real backend (see integration).
  test.beforeEach(async ({ page }) => {
    await mockHealthAvailable(page);
  });

  test('renders the visual lab without runtime or hydration errors', async ({ page }) => {
    const { problems, foreignRequests } = watchPage(page);

    await page.goto('/');

    await expect(
      page.getByRole('heading', { level: 1, name: 'ERP HT Semillas / Mahonega' }),
    ).toBeVisible();
    await expect(page.getByText(/Fase 0\.5\.1/)).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es-AR');

    // Wait until React has hydrated before asserting that nothing went wrong.
    await waitForHydration(page);
    await page.waitForLoadState('networkidle');

    expect(problems).toEqual([]);
    expect(foreignRequests).toEqual([]);
  });

  test('keeps the real backend status indicator next to the lab', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('Backend disponible')).toBeVisible();
    await expect(page.getByText(/no garantiza la disponibilidad de MySQL/i)).toBeVisible();
  });

  test('shows the lab components with fictitious data only', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByText('Datos ficticios')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Abrir confirmación' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Abrir detalle' })).toBeVisible();
    await expect(page.getByRole('navigation')).toHaveCount(0);
  });

  test('server-renders Ant Design styles and the theme (no unstyled first paint)', async ({
    request,
  }) => {
    const response = await request.get('/');
    const html = await response.text();

    expect(response.ok()).toBe(true);
    expect(html).toContain('id="antd-cssinjs"');
    expect(html).toContain('@layer antd');
    // Ant Design's root tokens are in the first response, not injected later.
    expect(html).toContain('--ant-color-primary');
    expect(html).toContain('id="erp-theme"');
    expect(html).toMatch(/<html[^>]*data-appearance="light"[^>]*data-density="normal"/);
    expect(html).toContain('Fase 0.5.1');
  });

  test('Tailwind utilities override Ant Design styles without !important', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);

    // A real Ant Design card first keeps its own radius; adding a Tailwind utility to it
    // overrides it. The layer order (`antd` before `utilities`) makes that work without !important.
    const card = page.locator('.ant-card').first();
    await expect(card).toHaveCSS('border-top-left-radius', '8px');

    await card.evaluate((node) => node.classList.add('rounded-none'));

    await expect(card).toHaveCSS('border-top-left-radius', '0px');
  });

  test('is a two column grid on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');

    const first = await page
      .locator('.ant-card', { hasText: 'Tipografía y jerarquía' })
      .boundingBox();
    const second = await page.locator('.ant-card', { hasText: 'Colores semánticos' }).boundingBox();

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(second!.x).toBeGreaterThan(first!.x + first!.width - 1);
    expect(Math.abs(second!.y - first!.y)).toBeLessThan(2);
  });

  test('stacks in one column on mobile without horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');

    const first = await page
      .locator('.ant-card', { hasText: 'Tipografía y jerarquía' })
      .boundingBox();
    const second = await page.locator('.ant-card', { hasText: 'Colores semánticos' }).boundingBox();

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(Math.abs(second!.x - first!.x)).toBeLessThan(2);
    expect(second!.y).toBeGreaterThan(first!.y + first!.height - 1);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
