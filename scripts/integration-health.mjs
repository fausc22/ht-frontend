// REAL local integration check: browser -> Next.js (same origin) -> rewrite -> Express backend.
// Not part of CI: it needs the sibling backend repository with its dependencies installed.
//
//   npm run test:integration            # development server, then production build
//   npm run test:integration -- --dev   # only `next dev`
//   npm run test:integration -- --prod  # only `next build` + `next start`
//
// It only starts, and later stops, the processes it creates itself (on free ports it picks).
// It never touches a backend or frontend you already have running, never migrates and never
// writes to the backend repository. A production run rebuilds `.next` with the temporary backend
// origin and then rebuilds it again with the default one.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(import.meta.dirname, '..');
const BACKEND_DIR = path.resolve(ROOT, process.env.BACKEND_DIR ?? '../backend');
const NEXT_BIN = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');
const HEALTH_PATH = '/api/v1/health/live';

const processes = [];
const log = (message) => process.stdout.write(`${message}\n`);

class CheckError extends Error {}

function check(condition, message) {
  if (!condition) {
    throw new CheckError(message);
  }
  log(`  ok  ${message}`);
}

async function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

function start(name, command, args, options) {
  const child = spawn(command, args, {
    ...options,
    detached: true, // own process group, so only our own tree is signalled
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const entry = { name, child, output: '' };
  const collect = (chunk) => {
    entry.output = (entry.output + chunk.toString()).slice(-4000);
  };
  child.stdout.on('data', collect);
  child.stderr.on('data', collect);
  entry.exited = new Promise((resolve) => child.once('exit', resolve));
  processes.push(entry);
  return entry;
}

async function stop(entry) {
  const { child } = entry;
  if (child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  const signalGroup = (signal) => {
    try {
      process.kill(-child.pid, signal);
    } catch {
      // already gone
    }
  };

  signalGroup('SIGTERM');
  const result = await Promise.race([entry.exited, sleep(10_000, 'timeout')]);
  if (result === 'timeout') {
    signalGroup('SIGKILL');
    await entry.exited;
  }
}

async function run(command, args, options) {
  const entry = start(command, command, args, options);
  const code = await entry.exited;
  processes.splice(processes.indexOf(entry), 1);
  if (code !== 0) {
    throw new CheckError(`${path.basename(command)} ${args.join(' ')} failed:\n${entry.output}`);
  }
}

async function waitForHttp(url, entry, timeoutMs = 90_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (entry.child.exitCode !== null) {
      throw new CheckError(`${entry.name} exited early:\n${entry.output}`);
    }
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {
      // not listening yet
    }
    await sleep(250);
  }
  throw new CheckError(`${entry.name} did not answer ${url} in time:\n${entry.output}`);
}

function startBackend(port) {
  return start('backend', process.execPath, ['--import', 'tsx', 'src/server.ts'], {
    cwd: BACKEND_DIR,
    env: {
      ...process.env,
      NODE_ENV: 'development',
      HOST: '127.0.0.1',
      PORT: String(port),
      LOG_LEVEL: 'warn',
    },
  });
}

async function scenario(mode) {
  log(`\n== ${mode === 'dev' ? 'development server' : 'production build'} ==`);

  const backendPort = await freePort();
  const frontendPort = await freePort();
  const backendOrigin = `http://127.0.0.1:${backendPort}`;
  const frontendOrigin = `http://127.0.0.1:${frontendPort}`;
  const env = { ...process.env, INTERNAL_API_ORIGIN: backendOrigin, NEXT_TELEMETRY_DISABLED: '1' };
  log(`backend ${backendOrigin} | frontend ${frontendOrigin}`);

  const backend = startBackend(backendPort);
  await waitForHttp(`${backendOrigin}${HEALTH_PATH}`, backend);
  log('  ok  the backend started and answers its health endpoint');

  if (mode === 'prod') {
    await run(process.execPath, [NEXT_BIN, 'build'], { cwd: ROOT, env });
    log('  ok  the frontend compiled with the temporary backend origin');
  }

  const frontendArgs =
    mode === 'dev'
      ? [NEXT_BIN, 'dev', '--hostname', '127.0.0.1', '--port', String(frontendPort)]
      : [NEXT_BIN, 'start', '--hostname', '127.0.0.1', '--port', String(frontendPort)];
  const frontend = start('frontend', process.execPath, frontendArgs, { cwd: ROOT, env });
  await waitForHttp(frontendOrigin, frontend);
  log('  ok  the frontend started');

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const problems = [];
    const healthResponses = [];
    const requestedOrigins = new Set();

    page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
    page.on('console', (message) => {
      const text = message.text();
      const isFailedLoad = /Failed to load resource|net::ERR_/.test(text);
      if ((message.type() === 'error' || message.type() === 'warning') && !isFailedLoad) {
        problems.push(`console.${message.type()}: ${text}`);
      }
    });
    page.on('request', (request) => requestedOrigins.add(new URL(request.url()).origin));
    page.on('response', (response) => {
      if (new URL(response.url()).pathname === HEALTH_PATH) {
        healthResponses.push(response);
      }
    });

    // 1. Backend available.
    await page.goto(frontendOrigin);
    await page.getByText('Backend disponible').waitFor({ timeout: 60_000 });

    const first = healthResponses[0];
    check(first !== undefined, 'the browser requested the health endpoint');
    check(
      new URL(first.url()).origin === frontendOrigin,
      'the request used the page origin (same origin)',
    );
    check(
      !requestedOrigins.has(backendOrigin),
      'the browser never contacted the backend origin directly',
    );
    check(first.status() === 200, 'the health endpoint answered 200 through the rewrite');
    check(
      JSON.stringify(await first.json()) === JSON.stringify({ status: 'ok' }),
      'the body is { "status": "ok" }',
    );
    check(
      /^[0-9a-f-]{36}$/i.test(first.headers()['x-request-id'] ?? ''),
      'X-Request-ID from the backend reaches the browser',
    );
    check(
      (await page.getByText('Backend disponible').count()) === 1,
      'the interface shows "Backend disponible"',
    );

    // 2. Backend stopped by this script: the interface must degrade gracefully.
    await stop(backend);
    check(
      backend.child.exitCode !== null || backend.child.signalCode !== null,
      'the temporary backend was stopped',
    );

    const before = healthResponses.length;
    await page.getByRole('button', { name: 'Volver a comprobar' }).click();
    await page.getByText('Backend no disponible').waitFor({ timeout: 30_000 });

    const down = healthResponses[before];
    check(down !== undefined, 'the browser asked again after the button was pressed');
    log(`  info  status returned by the proxy with the backend down: ${down.status()}`);
    check(down.status() >= 500, 'the proxy answered with a gateway/server error');
    check(
      (await page.getByRole('heading', { level: 1 }).count()) === 1,
      'the page keeps rendering with the backend down',
    );
    check(
      (await page.getByText('No se pudo conectar con el servidor.').count()) +
        (await page.getByText(/respondió con un error \(HTTP 5\d\d\)/).count()) ===
        1,
      'the interface shows a safe Spanish message',
    );
    check(
      problems.length === 0,
      `no hydration, page or console errors (${problems.join(' | ') || 'none'})`,
    );
  } finally {
    await browser.close();
    await stop(frontend);
    await stop(backend);
  }

  // Everything this scenario started must be gone.
  for (const port of [backendPort, frontendPort]) {
    const stillOpen = await fetch(`http://127.0.0.1:${port}/`).then(
      () => true,
      () => false,
    );
    check(!stillOpen, `port ${port} is free again`);
  }
}

async function main() {
  const flags = new Set(process.argv.slice(2));
  const modes = flags.has('--dev') ? ['dev'] : flags.has('--prod') ? ['prod'] : ['dev', 'prod'];

  if (!existsSync(path.join(BACKEND_DIR, 'src', 'server.ts'))) {
    throw new CheckError(`Backend not found at ${BACKEND_DIR}. Set BACKEND_DIR to its folder.`);
  }
  if (!existsSync(path.join(BACKEND_DIR, 'node_modules', 'tsx'))) {
    throw new CheckError('Run `npm ci` in the backend repository first (tsx is missing).');
  }

  let restoreBuild = false;
  try {
    for (const mode of modes) {
      restoreBuild ||= mode === 'prod';
      await scenario(mode);
    }
  } finally {
    for (const entry of processes.slice().reverse()) {
      await stop(entry);
    }
    if (restoreBuild) {
      log('\nRebuilding with the default backend origin');
      const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' };
      delete env.INTERNAL_API_ORIGIN;
      await run(process.execPath, [NEXT_BIN, 'build'], { cwd: ROOT, env }).catch((error) => {
        process.stderr.write(`${error.message}\n`);
        process.exitCode = 1;
      });
    }
  }

  log('\nReal integration check passed.');
}

main().catch((error) => {
  process.stderr.write(
    `\nIntegration check failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exit(1);
});
