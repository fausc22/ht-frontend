# ERP HT Semillas / Mahonega — frontend

Repositorio privado e independiente. Estado: fundaciones técnicas (fase 0.3), integración tipada con el backend (fase 0.4), fundaciones visuales (fase 0.5.1), catálogo visual aislado en Storybook 11 (fase 0.5.2) y biblioteca base de componentes empresariales reutilizables (fase 0.5.3). Hay una aplicación Next.js con Ant Design, Tailwind, TanStack Query, un cliente HTTP generado desde el contrato OpenAPI, pruebas y CI, un laboratorio visual interno con tokens de diseño, tema claro/oscuro, densidad y dos perfiles visuales provisionales (con el indicador de `GET /api/v1/health/live`), y un catálogo en Storybook (`npm run storybook`, puerto `6006`) con fundaciones, componentes nativos, patrones, los 16 componentes empresariales propios y `BackendStatus` simulado con MSW 2. No hay autenticación, layout definitivo, dashboard ni módulos de negocio.

## Empezar

1. Abrir este repositorio como carpeta en Cursor (o workspace multi-root con ambos repositorios).
2. Leer [AGENTS.md](AGENTS.md), [plan de Fase 0](docs/phase-0.md) y [dependencias](docs/dependencies.md).
3. Usar Node.js `24.11.0` (`nvm use`), igual que el backend. No instalar otra versión global desde este repositorio.
4. Instalar con `npm ci`.
5. Ejecutar `npm run dev` y abrir <http://localhost:3000>.

## Requisitos locales

- Node.js `24.11.0` y npm `11.6.1`, como indica `.nvmrc`.
- macOS ARM64 o Ubuntu Linux.
- Para el E2E: Chromium de Playwright (`npx playwright install chromium`, una sola vez por máquina). En Linux sin las bibliotecas del sistema, `npx playwright install --with-deps chromium`.
- No hace falta el backend ni MySQL para instalar, compilar, probar ni correr la aplicación: sin backend, la pantalla muestra «Backend no disponible».
- Para la integración real (`npm run test:integration`) hace falta el repositorio `backend` como carpeta hermana, con `npm ci` ejecutado.

## Instalación

```bash
nvm use
npm ci
```

`npm ci` instala exactamente `package-lock.json`. No usar `--force` ni `--legacy-peer-deps`. Verá advertencias `ERESOLVE overriding peer dependency` de los plugins de `eslint-config-next`; están explicadas en [docs/dependencies.md](docs/dependencies.md).

## Ejecución

```bash
npm run dev              # desarrollo, puerto 3000
npm run build            # compilación de producción
npm start                # sirve la compilación, puerto 3000
npm run storybook        # catálogo visual aislado, puerto 6006 (sin backend)
npm run build-storybook  # compilación estática de Storybook en storybook-static/
```

### Con el backend

Ambos proyectos son repositorios independientes. En dos terminales:

```bash
# backend/ (puerto 3001 por defecto, 127.0.0.1)
npm run dev

# frontend/
npm run dev          # http://localhost:3000
```

El navegador llama a `/api/v1/...` en el mismo origen que la página. En local, Next.js reenvía ese prefijo al backend con un rewrite (`next.config.ts`); en producción lo hará Caddy:

```mermaid
flowchart LR
  browser[Navegador] -->|"/api/v1/..."| next[Next.js :3000]
  next -->|"rewrite local"| express[Express :3001]
  caddy[Caddy en producción] -->|"/api/v1"| express
  caddy -->|"resto"| next
```

El destino se configura con la variable **privada** `INTERNAL_API_ORIGIN` (ver [.env.example](.env.example); por defecto `http://127.0.0.1:3001`). Solo acepta `http://127.0.0.1:<puerto>` o `http://localhost:<puerto>`. Nunca se usa `NEXT_PUBLIC_API_URL`: el navegador no conoce la dirección interna. **Cuándo se lee:** al iniciar `next dev` y durante `next build`; el valor queda grabado en la compilación y `next start` no lo relee. Si cambia el puerto del backend, hay que reiniciar `next dev` o volver a compilar.

```bash
INTERNAL_API_ORIGIN=http://127.0.0.1:4010 npm run dev
```

Con el backend apagado la aplicación compila, arranca y renderiza; solo la tarjeta «Conexión con el backend» indica «Backend no disponible». Esa tarjeta refleja únicamente que el proceso HTTP del backend responde: no garantiza MySQL, autenticación ni módulos comerciales.

### Contrato OpenAPI

El backend es la única fuente de verdad. El frontend versiona una copia y los tipos generados:

```text
contracts/openapi.json              copia del contrato (no se edita; fuera de Prettier para conservar el hash)
contracts/openapi.provenance.json   sha256, ruta de origen y commit del backend (null si no tiene commits)
src/lib/api/generated/schema.ts     tipos generados (no se edita a mano)
```

```bash
npm run api:sync       # explícito: copia ../backend/openapi/openapi.json y registra la procedencia
npm run api:generate   # regenera schema.ts (offline)
npm run api:check      # offline: contrato válido, hash coincidente y tipos idénticos
```

`OPENAPI_SOURCE=<ruta de archivo> npm run api:sync` usa otro origen local (nunca una URL). Tras cambiar el contrato en el backend: `npm run api:sync && npm run api:generate && npm run typecheck`. `api:check` corre en CI sin el backend. **Comprobar el contrato local no garantiza que coincida con la última versión del backend**: solo `api:sync` contra un clon actualizado lo asegura. Decisión: [ADR-002](docs/decisions/ADR-002-contrato-openapi-versionado.md).

### Cliente HTTP y errores

```ts
const body = await request(() =>
  apiClient.GET('/api/v1/health/live', { signal: withTimeout(signal, 5_000) }),
);
```

`apiClient` (`src/lib/api/client.ts`) usa `openapi-fetch` con rutas relativas y `credentials: 'same-origin'`; no guarda tokens. `request()` devuelve el dato tipado o lanza un `ApiError` con `kind` (`http`, `network`, `timeout`, `cancelled`, `invalid_response`), `status`, `code`, `requestId` (Problem Details o cabecera `X-Request-ID`), `errors` y `retryAfterMs`, más un `userMessage` en español. Convenciones de TanStack Query, reintentos y limitaciones: [docs/standards.md](docs/standards.md).

Por ahora solo se consume desde Client Components. Las solicitudes desde Server Components necesitarán una estrategia propia de origen y propagación segura de cookies, y no se implementó. El mismo origen no sustituye CSRF, autorización ni aislamiento por empresa, que siguen pendientes.

## Calidad

```bash
npm run lint
npm run lint:fix
npm run format
npm run format:check
npm run typecheck      # next typegen && tsc --noEmit
npm run test
npm run test:watch
npm run test:coverage
npm run test:e2e       # compila y ejecuta Playwright (Chromium, puerto 3100; respuestas simuladas)
npm run test:storybook # ejecuta las stories y funciones play en Chromium (vitest.storybook.config.ts)
npm run test:visual-review    # compila y guarda capturas locales en tmp/design-review/ (ignorada por git)
npm run test:storybook-review # compila Storybook y guarda capturas locales en tmp/design-review/storybook/
npm run test:integration      # local: arranca el backend hermano y comprueba el flujo real (no corre en CI)
```

`next build` no reemplaza a `npm run lint`: ESLint se ejecuta de forma explícita. `npm run typecheck` genera primero los tipos de Next, por lo que funciona desde una instalación limpia.

## Arquitectura inicial

```text
.storybook/         configuración de Storybook 11, handlers MSW en mocks/ y worker en public/
contracts/          openapi.json y openapi.provenance.json (copia versionada del contrato)
scripts/            sync-openapi, generate-api-types, check-api-types, integration-health, storybook-visual-review
src/
  app/              layout.tsx, page.tsx, globals.css
  catalog/          catálogo visual en Storybook (foundations, components, patterns, system)
  components/       ui, layouts, feedback, tables, forms (con *.stories.tsx), y laboratorio visual interno
  config/           internal-api-origin.ts (validación del destino del rewrite)
  features/system/  queries/ (health) y components/backend-status.tsx
  lib/api/          client, request, errors, retry y generated/schema.ts
  lib/dates/        civil-date.ts (manejo estricto YYYY-MM-DD / DD/MM/YYYY sin toISOString)
  lib/money/        parse.ts y format.ts (precisión Decimal.js y formato es-AR sin Number)
  providers/        app-providers.tsx, theme-provider.tsx, query-client.ts
  theme/            tokens, brands, palette, create-theme, css-variables, font, preferences (fuente única de tokens)
tests/              pruebas de componentes, helpers, cliente y contrato (Vitest; `enterprise/` cubre fase 0.5.3)
  e2e/              pruebas en navegador (Playwright, backend simulado)
```

Las carpetas de ARQ-05 que todavía no tienen contenido (`hooks`, `stores`, `types`, `lib/auth`, `lib/utils`) se crean cuando se necesiten. Server Components por defecto; `'use client'` solo donde hay interacción. Cada componente exporta su implementación y tipos sin barrels globales (`index.ts`).

### Estilos: Ant Design y Tailwind

Ant Design aporta los componentes y se renderiza en el servidor con `@ant-design/nextjs-registry`. Tailwind CSS 4 aporta layout y utilidades. No se importa Preflight de Tailwind y los estilos de Ant Design van en `@layer antd`, antes de las utilidades, de modo que una clase de Tailwind sobre un componente de Ant Design gana sin `!important`. Detalle en [docs/standards.md](docs/standards.md).

### Providers

`AppProviders` compone `QueryClientProvider` (cliente por árbol, nunca singleton de módulo), `ThemeProvider` (tema, densidad y perfil visual), `ConfigProvider` de Ant Design con locale `es_ES` y el tema generado desde los tokens, y `App` de Ant Design. Day.js usa el locale `es`. El documento declara `lang="es-AR"`.

### Design System y preferencias visuales

Los tokens se escriben una vez en `src/theme/` y producen el tema de Ant Design y las variables CSS que usa Tailwind. Hay tema **claro, oscuro o del sistema**, densidad **normal o compacta** y dos perfiles visuales **provisionales** (HT Semillas y Mahonega; sin logos). La elección se guarda en la cookie `erp-ui`, que solo contiene aspecto (nunca sesión, tokens, empresa ni datos de negocio), así que el servidor responde ya con el tema correcto. El perfil visual **no** es la empresa activa. Tipografía Inter autoalojada. Contrastes WCAG 2.2 AA verificados con pruebas. Detalle: [docs/design-system.md](docs/design-system.md) y [ADR-003](docs/decisions/ADR-003-preferencias-visuales.md).

### Formularios y números

React Hook Form con `zodResolver` y `Controller`; Ant Design solo como control visual (sin `Form` de Ant Design). Los DECIMAL y BIGINT del backend se manejan como cadenas (`string | null`) con `decimal.js` en `src/lib/money/`, `MoneyDisplay` y `MoneyInput`, y las fechas civiles del calendario con `dayjs` estricto (`YYYY-MM-DD` / `DD/MM/YYYY`) en `src/lib/dates/civil-date.ts` y `DateRangeFilter`.

## Pruebas

- **Vitest, React Testing Library y jsdom** (`npm run test`, sin red): tokens y paletas, contraste WCAG, integración con Ant Design y Tailwind, preferencias visuales y `ThemeProvider` (incluyendo `persist={false}`); cliente tipado (URL relativa, credenciales, señal de cancelación), Problem Details, errores sin Problem Details o con HTML, conectividad, cancelación, timeout, request ID, política de reintentos, validación del origen interno, contrato versionado y tipos generados, consulta de health y sus cuatro estados, botón de volver a comprobar, providers, formularios, decimales, fechas civiles y los 16 componentes empresariales (`tests/enterprise/`). `npm run test:coverage` excluye `src/**/*.stories.tsx` y `src/catalog/**` (cubiertos en navegador por `npm run test:storybook`). `fetch` se sustituye con mocks controlados; no se usa MSW.
- **Storybook 11 y Vitest Browser** (`npm run test:storybook`, Chromium vía `@vitest/browser-playwright`, separado de `npm run test`): ejecuta todas las stories de `src/catalog/` y de `src/components/**`, sus funciones `play` y las comprobaciones de `@storybook/addon-a11y`. `Sistema/BackendStatus` usa MSW 2.15.0 aislado exclusivamente dentro de Storybook (`.storybook/public/mockServiceWorker.js`).
- **Playwright con respuestas simuladas** (`npm run test:e2e`, Chromium, puerto `3100`, sirve la compilación): el laboratorio visual (temas, persistencia, perfil, densidad, táctil, teclado, modal, drawer, tipografía, movimiento reducido, sin errores de hidratación y sin desbordamiento horizontal entre 320 y 1440 px), el SSR de estilos y los estados disponible, no disponible (conexión rechazada y 502 HTML), error de respuesta con request ID y recuperación. Las respuestas se fabrican con `page.route`; no requiere backend.
- **Integración real, solo local** (`npm run test:integration`): elige puertos libres, arranca el backend hermano y el frontend (primero `next dev`, luego `next build` + `next start`, con `INTERNAL_API_ORIGIN` apuntando a ese backend), abre Chromium, verifica que la solicitud va al mismo origen y que la interfaz muestra «Backend disponible», detiene el backend que inició y verifica «Backend no disponible», y cierra todo lo que creó. No toca procesos ajenos, no migra ni modifica el backend. La ejecución de producción vuelve a compilar `.next` con el destino por defecto al terminar. `--dev` o `--prod` ejecutan un solo modo; `BACKEND_DIR` cambia la carpeta del backend.

## Git hooks y CI

`npm ci` instala Husky. `pre-commit` ejecuta lint-staged (ESLint y Prettier sobre los archivos en stage) y `commit-msg` valida Conventional Commits con commitlint. No corren pruebas. En entornos automatizados: `HUSKY=0`.

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) corre en push y pull request a `master` con permisos de solo lectura: verificación offline del contrato y los tipos generados (`api:check`), formato, lint, typecheck, pruebas (`npm run test`), build independiente del backend, compilación estática de Storybook (`build-storybook`), Chromium, pruebas de stories en navegador (`test:storybook`) e E2E con respuestas simuladas, y en un job separado `npm audit` sin excepciones. Todavía no se ejecutó en GitHub porque no hay commit ni push.

## Limitaciones y pendientes

- La pantalla `/` es un laboratorio visual temporal y se reemplazará por el layout definitivo.
- El contrato versionado puede quedar atrasado respecto del backend hasta la próxima ejecución de `npm run api:sync`; `api:check` no lo detecta.
- Los rewrites no se releen al arrancar `next start`: cambiar el destino exige recompilar. Caddy hará este trabajo en producción.
- Sin cliente HTTP para Server Components, sin autenticación, CSRF, empresa activa ni permisos. Un 401 no redirige a ningún lado.
- Los colores de los perfiles visuales y la superficie elevada oscura son provisionales; no hay logos ni identidad oficial validada. Con el tema «Sistema» puede haber un parpadeo si el sistema operativo cambió entre visitas. Más limitaciones en [docs/design-system.md](docs/design-system.md).
- MSW 2.15.0 existe **solo** dentro de Storybook (`.storybook/public/`); no entra en la aplicación Next.js ni en `npm run test` / `npm run test:integration`. Queda en la línea 2.x hasta que `msw-storybook-addon` soporte MSW 3.
- Sin Recharts, Zustand, Serwist ni Sentry. Sin service worker ni caché offline en la aplicación real.
- Sin CSP en Next.js; se definirá en Caddy.
- Ant Design no tiene locale `es_AR`; se usa `es_ES`.
- La integración real no corre en CI (necesita el backend); es un control local.

## Documentación

- [Arquitectura aprobada](docs/architecture/README.md)
- [Normas de desarrollo](docs/standards.md)
- [Design System](docs/design-system.md)
- [Dependencias](docs/dependencies.md)
- [Decisiones y pendientes](docs/decisions/README.md)
- [Reglas Cursor](.cursor/rules/)

No incluir credenciales ni datos reales. No contratar VPS todavía. La rama principal existente es `master`; la arquitectura prevé `main` más adelante y esta fase no la renombró ni creó `staging` o `develop`.
