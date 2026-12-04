import { expect, test, type Page } from '@playwright/test';
import {
  choosePreference,
  mockHealthAvailable,
  readPreferencesCookie,
  seedPreferences,
  waitForHydration,
  watchPage,
} from './helpers';

const PRIMARY_BUTTON = (page: Page) => page.getByRole('button', { name: 'Nuevo', exact: true });
const rgb = (hex: string) => {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
};
const appearanceOf = (page: Page) => page.locator('html').getAttribute('data-appearance');

test.beforeEach(async ({ page }) => {
  await mockHealthAvailable(page);
});

test.describe('appearance', () => {
  test('paints the light theme by default', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);

    expect(await appearanceOf(page)).toBe('light');
    await expect(page.locator('body')).toHaveCSS('background-color', rgb('#F5F7FA'));
    await expect(PRIMARY_BUTTON(page)).toHaveCSS('background-color', rgb('#39764F'));
  });

  test('switches to dark, repaints and persists across reloads', async ({ page, context }) => {
    await page.goto('/');
    await waitForHydration(page);

    await choosePreference(page, 'Oscuro');

    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', rgb('#111827'));
    await expect(PRIMARY_BUTTON(page)).toHaveCSS('background-color', rgb('#75B68B'));
    // Dark ink on the pastel accent (white would fail WCAG).
    await expect(PRIMARY_BUTTON(page)).toHaveCSS('color', rgb('#111827'));

    const stored = await readPreferencesCookie(context);
    expect(stored.get('appearance')).toBe('dark');
    expect([...stored.keys()].sort()).toEqual(['appearance', 'brand', 'density', 'resolved']);

    await page.reload();
    await waitForHydration(page);
    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark');
    await expect(page.getByRole('radio', { name: 'Oscuro' })).toBeChecked();
  });

  test('the server already paints the saved theme (no flash)', async ({ browser, baseURL }) => {
    const context = await browser.newContext();
    await seedPreferences(context, baseURL!, {
      appearance: 'dark',
      density: 'compact',
      brand: 'mahonega',
    });

    // The raw HTML response, before any JavaScript runs.
    const response = await context.request.get('/');
    const html = await response.text();

    expect(html).toMatch(/<html[^>]*data-appearance="dark"/);
    expect(html).toMatch(/<html[^>]*data-density="compact"/);
    expect(html).toMatch(/<html[^>]*data-brand="mahonega"/);
    await context.close();
  });

  test('falls back to the defaults when the cookie is corrupt', async ({ browser, baseURL }) => {
    const context = await browser.newContext();
    await context.addCookies([
      { name: 'erp-ui', value: 'appearance=neon&brand=%00', url: baseURL! },
    ]);
    const page = await context.newPage();
    await mockHealthAvailable(page);
    const { problems } = watchPage(page);

    await page.goto('/');
    await waitForHydration(page);

    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-brand', 'ht-semillas');
    expect(problems).toEqual([]);
    await context.close();
  });

  test('follows the operating system, live, when the preference is `system`', async ({
    page,
    context,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await waitForHydration(page);

    await choosePreference(page, 'Sistema');
    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark');
    expect((await readPreferencesCookie(context)).get('resolved')).toBe('dark');

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'light');

    // What the server reads after a reload matches what the browser reports.
    await page.reload();
    await waitForHydration(page);
    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'light');
  });

  test('renders overlays (modal, notification) with the active theme', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);
    await choosePreference(page, 'Oscuro');

    await page.getByRole('button', { name: 'Mostrar notificación' }).click();
    const notice = page.locator('.ant-notification-notice').first();
    await expect(notice).toBeVisible();
    await expect(notice).toHaveCSS('background-color', rgb('#263244'));

    await page.getByRole('button', { name: 'Abrir confirmación' }).click();
    const dialog = page.getByRole('dialog', { name: 'Eliminar registro de demostración' });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.ant-modal-container')).toHaveCSS(
      'background-color',
      rgb('#263244'),
    );
  });
});

test.describe('visual profile', () => {
  test('switches between HT Semillas and Mahonega and persists it', async ({ page, context }) => {
    await page.goto('/');
    await waitForHydration(page);
    await expect(page.getByTestId('appearance-summary')).toContainText('HT Semillas');

    await choosePreference(page, 'Mahonega');

    await expect(page.locator('html')).toHaveAttribute('data-brand', 'mahonega');
    await expect(page.getByTestId('appearance-summary')).toContainText('Mahonega');
    await expect(PRIMARY_BUTTON(page)).toHaveCSS('background-color', rgb('#87633F'));
    expect((await readPreferencesCookie(context)).get('brand')).toBe('mahonega');

    await page.reload();
    await waitForHydration(page);
    await expect(page.locator('html')).toHaveAttribute('data-brand', 'mahonega');
    await expect(page.getByRole('radio', { name: 'Mahonega' })).toBeChecked();
  });

  test('uses the dark accent of each profile', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);
    await choosePreference(page, 'Oscuro');
    await choosePreference(page, 'Mahonega');

    await expect(PRIMARY_BUTTON(page)).toHaveCSS('background-color', rgb('#C7A57C'));
  });

  test('does not claim an active company, a logo or a permission', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);
    await choosePreference(page, 'Mahonega');

    await expect(page.getByText('Solo cambia el aspecto')).toBeVisible();
    // Ant Design's own icons are SVGs; there is no raster logo or brand image.
    await expect(page.locator('img')).toHaveCount(0);
  });
});

test.describe('density and touch targets', () => {
  test('compact density reduces control heights without shrinking the text', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);
    const button = PRIMARY_BUTTON(page);

    const normal = await button.evaluate((node) => node.getBoundingClientRect().height);
    await choosePreference(page, 'Compacta');
    await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');
    const compact = await button.evaluate((node) => node.getBoundingClientRect().height);
    const fontSize = await button.evaluate((node) => getComputedStyle(node).fontSize);

    expect(normal).toBe(36);
    expect(compact).toBe(32);
    expect(fontSize).toBe('14px');
  });

  test('table rows are denser in the compact density', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);
    const row = page.locator('.ant-table-tbody tr.ant-table-row').first();

    const normal = await row.evaluate((node) => node.getBoundingClientRect().height);
    await choosePreference(page, 'Compacta');
    await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');
    const compact = await row.evaluate((node) => node.getBoundingClientRect().height);

    expect(compact).toBeLessThan(normal);
  });

  test('a touch device always gets controls of at least 44px, whatever the density', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    await seedPreferences(context, baseURL!, { density: 'compact' });
    const page = await context.newPage();
    await mockHealthAvailable(page);

    await page.goto('/');
    await waitForHydration(page);

    for (const locator of [
      PRIMARY_BUTTON(page),
      page.getByRole('button', { name: 'Abrir confirmación' }),
      page.locator('.ant-input-affix-wrapper').first(),
      page.locator('.ant-picker').first(),
      page.locator('.ant-select').first(),
      page.locator('.ant-checkbox-wrapper').first(),
      page.locator('label.ant-radio-button-wrapper').first(),
    ]) {
      const box = await locator.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    await context.close();
  });
});

test.describe('keyboard and focus', () => {
  test('the skip link is the first stop, appears on focus and moves focus to the content', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForHydration(page);

    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Saltar al contenido' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();

    await page.keyboard.press('Enter');
    await expect(page.locator('main#contenido')).toBeFocused();
  });

  test('every control shows a visible focus indicator', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);
    await page.keyboard.press('Tab'); // skip link

    const unfocusedWithoutIndicator: string[] = [];
    for (let step = 0; step < 14; step += 1) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null;
        if (!element) return null;
        // Ant Design draws the ring on the wrapper of hidden inputs; look at the closest styled box.
        const holders = [element, element.parentElement, element.closest('label')].filter(
          (node): node is HTMLElement => node instanceof HTMLElement,
        );
        const visible = holders.some((node) => {
          const style = getComputedStyle(node);
          return (
            (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2) ||
            style.boxShadow !== 'none'
          );
        });
        return {
          label: `${element.tagName}:${element.getAttribute('aria-label') ?? element.textContent?.slice(0, 20) ?? ''}`,
          visible,
        };
      });
      if (info && !info.visible) unfocusedWithoutIndicator.push(info.label);
    }

    expect(unfocusedWithoutIndicator).toEqual([]);
  });

  test('the preference radios work with the arrow keys', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);

    await page.getByRole('radio', { name: 'Claro' }).focus();
    await page.keyboard.press('ArrowRight');

    await expect(page.getByRole('radio', { name: 'Oscuro' })).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark');
  });

  test('the confirmation modal opens, traps the focus and closes with Escape', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);

    const opener = page.getByRole('button', { name: 'Abrir confirmación' });
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'Eliminar registro de demostración' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Eliminar' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeVisible();

    // The focus stays inside the dialog while tabbing.
    for (let step = 0; step < 4; step += 1) {
      await page.keyboard.press('Tab');
      // The focus may pass through a sentinel for an instant before it settles in the dialog.
      await expect
        .poll(() => page.evaluate(() => !!document.activeElement?.closest('.ant-modal-wrap')))
        .toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('the modal closes with its cancel button', async ({ page }) => {
    await page.goto('/');
    await waitForHydration(page);

    await page.getByRole('button', { name: 'Abrir confirmación' }).click();
    const dialog = page.getByRole('dialog', { name: 'Eliminar registro de demostración' });
    await dialog.getByRole('button', { name: 'Cancelar' }).click();

    await expect(dialog).toBeHidden();
  });

  test('the drawer opens, shows the fictitious detail and closes by keyboard and by button', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForHydration(page);

    await page.getByRole('button', { name: 'Abrir detalle' }).click();
    const drawer = page.getByRole('dialog', { name: 'Detalle del registro (demostración)' });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByText('DEMO-001')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();

    await page.getByRole('button', { name: 'Abrir detalle' }).click();
    await drawer.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
    await expect(drawer).toBeHidden();
  });

  test('the drawer fits the viewport on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await waitForHydration(page);

    await page.getByRole('button', { name: 'Abrir detalle' }).click();
    const drawer = page.getByRole('dialog', { name: 'Detalle del registro (demostración)' });
    await expect(drawer).toBeVisible();

    const box = await drawer.boundingBox();
    expect(box!.width).toBeLessThanOrEqual(320);
  });
});

test.describe('typography', () => {
  test('loads the self-hosted Inter and aligns digits with tabular figures', async ({ page }) => {
    const { foreignRequests } = watchPage(page);
    await page.goto('/');
    await waitForHydration(page);

    expect(await page.evaluate(() => document.fonts.check('14px Inter'))).toBe(true);
    expect(foreignRequests).toEqual([]);

    const widths = await page.evaluate(() => {
      const measure = (text: string, tabular: boolean) => {
        const node = document.createElement('span');
        node.textContent = text;
        node.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font-variant-numeric:${tabular ? 'tabular-nums' : 'normal'}`;
        document.body.append(node);
        const width = node.getBoundingClientRect().width;
        node.remove();
        return width;
      };
      return {
        tabularOnes: measure('1111111', true),
        tabularEights: measure('8888888', true),
        proportionalOnes: measure('1111111', false),
        proportionalEights: measure('8888888', false),
      };
    });

    expect(widths.tabularOnes).toBeCloseTo(widths.tabularEights, 1);
    expect(widths.proportionalOnes).toBeLessThan(widths.proportionalEights);
  });

  test('uses Inter as the computed font of the body and of Ant Design components', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForHydration(page);

    for (const selector of ['body', '.ant-btn', '.ant-input']) {
      const family = await page
        .locator(selector)
        .first()
        .evaluate((node) => getComputedStyle(node).fontFamily);
      expect(family, selector).toMatch(/inter/i);
    }
  });
});

test.describe('reduced motion', () => {
  async function delayedHealth(page: Page) {
    await page.unroute('**/api/v1/health/live');
    await page.route('**/api/v1/health/live', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'ok' }),
      });
    });
  }

  test('animates the loading spinner by default', async ({ page }) => {
    await delayedHealth(page);
    await page.goto('/');

    const spinner = page.locator('svg.animate-spin, svg.motion-safe\\:animate-spin').first();
    await expect(spinner).toBeVisible();
    expect(await spinner.evaluate((node) => getComputedStyle(node).animationName)).not.toBe('none');
  });

  test('stops the spinner when the user prefers reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await delayedHealth(page);
    await page.goto('/');

    const spinner = page.locator('svg.motion-safe\\:animate-spin').first();
    await expect(spinner).toBeVisible();
    expect(await spinner.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
  });
});

test.describe('responsive: no horizontal overflow', () => {
  for (const width of [320, 375, 768, 1280, 1440]) {
    for (const appearance of ['light', 'dark'] as const) {
      test(`${width}px, ${appearance}`, async ({ browser, baseURL }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await seedPreferences(context, baseURL!, { appearance });
        const page = await context.newPage();
        await mockHealthAvailable(page);
        const { problems } = watchPage(page);

        await page.goto('/');
        await waitForHydration(page);
        await page.waitForLoadState('networkidle');

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);

        // The table scrolls inside its own container instead of widening the page.
        const table = await page
          .locator('.ant-table-content')
          .first()
          .evaluate((node) => ({
            scrollWidth: node.scrollWidth,
            clientWidth: node.clientWidth,
          }));
        if (width < 768) expect(table.scrollWidth).toBeGreaterThan(table.clientWidth);

        // Every preference control stays inside the viewport.
        for (const label of [
          'Claro',
          'Oscuro',
          'Sistema',
          'Normal',
          'Compacta',
          'HT Semillas',
          'Mahonega',
        ]) {
          const box = await page
            .locator('label.ant-radio-button-wrapper')
            .filter({ hasText: label })
            .boundingBox();
          expect(box!.x + box!.width, label).toBeLessThanOrEqual(width);
          expect(box!.x, label).toBeGreaterThanOrEqual(0);
        }

        expect(problems).toEqual([]);
        await context.close();
      });
    }
  }
});
