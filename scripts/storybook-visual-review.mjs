// Local visual captures of the static Storybook catalog (`tmp/design-review/storybook/`).
// Never committed; serves `storybook-static/` on an ephemeral port and shuts down cleanly.
import { createReadStream, existsSync } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(import.meta.dirname, '..');
const STATIC_DIR = path.join(ROOT, 'storybook-static');
const OUTPUT_DIR = path.join(ROOT, 'tmp', 'design-review', 'storybook');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const urlPath = (req.url ?? '/').split('?')[0];
        const decoded = decodeURIComponent(urlPath === '/' ? '/index.html' : urlPath);
        const safePath = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
        let filePath = path.join(STATIC_DIR, safePath);

        const info = await stat(filePath).catch(() => null);
        if (info?.isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        }
        if (!filePath.startsWith(STATIC_DIR) || !existsSync(filePath)) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }

        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
        });
        createReadStream(filePath).pipe(res);
      } catch (error) {
        res.writeHead(500);
        res.end(error instanceof Error ? error.message : 'Server error');
      }
    });

    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        reject(new Error('Unexpected server address'));
        return;
      }
      resolve({ server, origin: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function attachErrorCollector(page, label, errors) {
  page.on('pageerror', (error) => errors.push(`${label} pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(`${label} console.error: ${message.text()}`);
    }
  });
}

async function captureIframe(
  browser,
  origin,
  errors,
  { width, height = 900, storyId, globals, filename, prepare },
) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  attachErrorCollector(page, filename, errors);
  await page.goto(
    `${origin}/iframe.html?id=${encodeURIComponent(storyId)}&viewMode=story&globals=${encodeURIComponent(globals)}`,
  );
  if (prepare) {
    await prepare(page);
  }
  await sleep(250);
  await page.screenshot({ path: path.join(OUTPUT_DIR, filename), fullPage: true });
  await context.close();
}

async function main() {
  if (!existsSync(path.join(STATIC_DIR, 'index.html'))) {
    throw new Error('storybook-static/index.html missing. Run `npm run build-storybook` first.');
  }

  await mkdir(OUTPUT_DIR, { recursive: true });
  const { server, origin } = await startStaticServer();
  const browser = await chromium.launch();
  const errors = [];

  try {
    // 1. Full Storybook UI shell
    {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      attachErrorCollector(page, 'shell', errors);
      await page.goto(`${origin}/?path=/story/fundaciones-colores-y-paletas--paletas-y-semanticos`);
      const frame = page.frameLocator('iframe#storybook-preview-iframe');
      await frame
        .getByText('Superficies y texto (variables del tema activo)')
        .waitFor({ timeout: 20_000 });
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'storybook-shell-light.png') });
      await context.close();
    }

    // 2. Foundations iframe captures (light, dark, Mahonega dark, compact)
    for (const capture of [
      {
        filename: 'fundaciones-colores-light.png',
        storyId: 'fundaciones-colores-y-paletas--paletas-y-semanticos',
        globals: 'appearance:light;brand:ht-semillas;density:normal',
        waitText: 'Superficies y texto (variables del tema activo)',
      },
      {
        filename: 'fundaciones-colores-dark.png',
        storyId: 'fundaciones-colores-y-paletas--paletas-y-semanticos',
        globals: 'appearance:dark;brand:ht-semillas;density:normal',
        waitText: 'Superficies y texto (variables del tema activo)',
      },
      {
        filename: 'fundaciones-perfiles-mahonega-dark.png',
        storyId: 'fundaciones-colores-y-paletas--perfiles-visuales-provisionales',
        globals: 'appearance:dark;brand:mahonega;density:normal',
        waitText: 'Perfiles visuales provisionales',
      },
      {
        filename: 'fundaciones-densidad-compacta-light.png',
        storyId: 'fundaciones-densidad-y-foco--densidad-y-foco',
        globals: 'appearance:light;brand:ht-semillas;density:compact',
        waitText: 'Densidad activa: Compacta',
      },
    ]) {
      await captureIframe(browser, origin, errors, {
        width: 1280,
        storyId: capture.storyId,
        globals: capture.globals,
        filename: capture.filename,
        prepare: async (page) => {
          await page.getByText(capture.waitText).first().waitFor({ timeout: 20_000 });
        },
      });
    }

    // 3. Enterprise components matrix: 375, 768, 1280, 1440 in light and dark
    const viewports = [375, 768, 1280, 1440];
    const appearances = ['light', 'dark'];

    for (const width of viewports) {
      for (const appearance of appearances) {
        const globals = `appearance:${appearance};brand:ht-semillas;density:normal`;

        // DataTable
        await captureIframe(browser, origin, errors, {
          width,
          storyId:
            width < 768
              ? 'componentes-empresariales-datatable--movil-tarjetas'
              : 'componentes-empresariales-datatable--interactivo-paginacion-orden-y-seleccion',
          globals,
          filename: `datatable-${width}-${appearance}.png`,
          prepare: async (page) => {
            if (width < 768) {
              await page.getByText('REG-001').first().waitFor({ timeout: 20_000 });
            } else {
              await page.getByText('Orden: code (asc)').waitFor({ timeout: 20_000 });
            }
          },
        });

        // MoneyInput
        await captureIframe(browser, origin, errors, {
          width,
          storyId: 'componentes-empresariales-moneyinput--con-react-hook-form-y-zod',
          globals,
          filename: `money-input-${width}-${appearance}.png`,
          prepare: async (page) => {
            await page
              .getByRole('textbox', { name: /Importe validado/i })
              .waitFor({ timeout: 20_000 });
          },
        });

        // FilterBar
        await captureIframe(browser, origin, errors, {
          width,
          storyId:
            width < 768
              ? 'componentes-empresariales-filterbar--movil-drawer'
              : 'componentes-empresariales-filterbar--escritorio-aplicar-y-limpiar',
          globals,
          filename: `filter-bar-${width}-${appearance}.png`,
          prepare: async (page) => {
            if (width < 768) {
              const trigger = page.getByRole('button', { name: 'Filtros' });
              await trigger.waitFor({ timeout: 20_000 });
              await trigger.click();
              await page.getByRole('dialog', { name: 'Filtros' }).waitFor({ timeout: 20_000 });
            } else {
              await page.getByRole('button', { name: 'Aplicar' }).waitFor({ timeout: 20_000 });
            }
          },
        });

        // ConfirmDialog
        await captureIframe(browser, origin, errors, {
          width,
          storyId: 'componentes-empresariales-confirmdialog--estandar',
          globals,
          filename: `confirm-dialog-${width}-${appearance}.png`,
          prepare: async (page) => {
            const trigger = page.getByRole('button', { name: 'Confirmar acción de ejemplo' });
            await trigger.waitFor({ timeout: 20_000 });
            await trigger.click();
            await page.getByRole('dialog').waitFor({ timeout: 20_000 });
          },
        });

        // DetailDrawer
        await captureIframe(browser, origin, errors, {
          width,
          storyId: 'componentes-empresariales-detaildrawer--estandar',
          globals,
          filename: `detail-drawer-${width}-${appearance}.png`,
          prepare: async (page) => {
            const trigger = page.getByRole('button', { name: 'Ver detalle de ejemplo' });
            await trigger.waitFor({ timeout: 20_000 });
            await trigger.click();
            await page.getByRole('dialog').waitFor({ timeout: 20_000 });
          },
        });
      }
    }

    // 4. HT Semillas / Mahonega & compact density at 1280 for DataTable & MoneyInput
    for (const variant of [
      { brand: 'ht-semillas', density: 'compact', appearance: 'light' },
      { brand: 'mahonega', density: 'normal', appearance: 'light' },
      { brand: 'mahonega', density: 'compact', appearance: 'dark' },
    ]) {
      const globals = `appearance:${variant.appearance};brand:${variant.brand};density:${variant.density}`;
      const suffix = `${variant.brand}-${variant.density}-${variant.appearance}`;

      await captureIframe(browser, origin, errors, {
        width: 1280,
        storyId: 'componentes-empresariales-datatable--interactivo-paginacion-orden-y-seleccion',
        globals,
        filename: `datatable-1280-${suffix}.png`,
        prepare: async (page) => {
          await page.getByText('Orden: code (asc)').waitFor({ timeout: 20_000 });
        },
      });

      await captureIframe(browser, origin, errors, {
        width: 1280,
        storyId: 'componentes-empresariales-moneyinput--con-react-hook-form-y-zod',
        globals,
        filename: `money-input-1280-${suffix}.png`,
        prepare: async (page) => {
          await page
            .getByRole('textbox', { name: /Importe validado/i })
            .waitFor({ timeout: 20_000 });
        },
      });
    }

    // 5. BackendStatus with MSW inside static build + verify zero erp-ui cookies written
    {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      attachErrorCollector(page, 'backend-status-msw', errors);
      await page.goto(
        `${origin}/iframe.html?id=${encodeURIComponent('sistema-backendstatus--backend-disponible')}&viewMode=story&globals=appearance:light`,
      );
      await page.getByText('Backend disponible').waitFor({ timeout: 20_000 });
      await sleep(350);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'backend-status-ok-light.png') });
      const cookies = await context.cookies();
      if (cookies.some((cookie) => cookie.name === 'erp-ui')) {
        throw new Error('Storybook wrote the `erp-ui` cookie unexpectedly.');
      }
      await context.close();
    }

    if (errors.length > 0) {
      throw new Error(`Runtime errors during Storybook visual review:\n${errors.join('\n')}`);
    }

    process.stdout.write(`Saved Storybook visual review screenshots to ${OUTPUT_DIR}\n`);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(() => resolve()));
  }
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
