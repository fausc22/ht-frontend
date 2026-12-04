import { test } from '@playwright/test';
import {
  choosePreference,
  mockHealthAvailable,
  seedPreferences,
  waitForHydration,
} from './helpers';

/**
 * Local captures for the human visual review. They are written to `tmp/design-review/`, which
 * is ignored by git: screenshots are never committed. Skipped unless explicitly requested:
 *
 *   npm run test:visual-review
 */
test.skip(
  !process.env.CAPTURE_SCREENSHOTS,
  'only with CAPTURE_SCREENSHOTS=1 (npm run test:visual-review)',
);

const OUTPUT = 'tmp/design-review';

for (const [name, width, height] of [
  ['desktop-1440', 1440, 900],
  ['desktop-1280', 1280, 900],
  ['tablet-768', 768, 1024],
  ['mobile-375', 375, 812],
  ['mobile-320', 320, 640],
] as const) {
  for (const appearance of ['light', 'dark'] as const) {
    for (const brand of ['ht-semillas', 'mahonega'] as const) {
      for (const density of ['normal', 'compact'] as const) {
        // Keep the matrix useful but small: every size in both themes for the default profile,
        // plus the other profile and the compact density on the main sizes.
        const essential = brand === 'ht-semillas' && density === 'normal';
        const main = name === 'desktop-1280' || name === 'mobile-375';
        if (!essential && !main) continue;

        test(`${name} ${appearance} ${brand} ${density}`, async ({ browser, baseURL }) => {
          const context = await browser.newContext({ viewport: { width, height } });
          await seedPreferences(context, baseURL!, { appearance, brand, density });
          const page = await context.newPage();
          await mockHealthAvailable(page);

          await page.goto('/');
          await waitForHydration(page);
          await page.screenshot({
            path: `${OUTPUT}/${name}-${appearance}-${brand}-${density}.png`,
            fullPage: true,
          });
          await context.close();
        });
      }
    }
  }
}

test('overlays: modal and drawer in the dark theme', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await seedPreferences(context, baseURL!, { appearance: 'dark' });
  const page = await context.newPage();
  await mockHealthAvailable(page);
  await page.goto('/');
  await waitForHydration(page);

  await page.getByRole('button', { name: 'Abrir confirmación' }).click();
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(600); // let the open animation finish before capturing
  await page.screenshot({ path: `${OUTPUT}/overlay-modal-dark.png` });
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });

  await page.getByRole('button', { name: 'Abrir detalle' }).click();
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUTPUT}/overlay-drawer-dark.png` });
  await context.close();
});

test('keyboard focus ring on the preference controls', async ({ page }) => {
  await mockHealthAvailable(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await waitForHydration(page);
  await choosePreference(page, 'Claro');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.screenshot({
    path: `${OUTPUT}/focus-light.png`,
    clip: { x: 0, y: 0, width: 1280, height: 400 },
  });
});
