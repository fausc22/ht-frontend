# Dependencias y versiones

Verificado el 2026-12-03 (fase 0.3) y el 2026-12-04 (fase 0.4, `openapi-fetch` y `openapi-typescript`; fase 0.5.1, Inter; fase 0.5.2, Storybook 11 y MSW 2) contra el registro npm, en Node.js 24.11.0 / npm 11.6.1, macOS ARM64. Las versiones directas están fijadas en `package.json` y `package-lock.json` (`.npmrc` con `save-exact=true`). Instalación reproducible: `npm ci`. No se usó `--force`, `--legacy-peer-deps` ni `npm audit fix --force`, y no se modificaron herramientas globales. No hay versiones alpha, beta, RC ni canary.

## Entorno

| Herramienta | Versión | Notas                                                                                                                                |
| ----------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Node.js     | 24.11.0 | Misma versión que el backend (`.nvmrc`). `engines`: `>=24.11.0 <25`. El parche LTS vigente era 24.23.0; no se cambió la instalación. |
| npm         | 11.6.1  | El que acompaña a ese Node. `engines`: `>=11.6.1 <12`.                                                                               |

## Producción

| Paquete                     | Versión | Motivo                                                                                                                                  |
| --------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| next                        | 16.5.0  | App Router. Tag `latest`. Node `>=20.9.0`.                                                                                              |
| react, react-dom            | 19.3.1  | Compatibles con Next 16.                                                                                                                |
| antd                        | 6.7.2   | Componentes empresariales. Peer `react >=18`.                                                                                           |
| @ant-design/nextjs-registry | 1.3.0   | Registro SSR de los estilos de Ant Design. Peers `antd >=5`, `next >=14`.                                                               |
| @tanstack/react-query       | 5.108.4 | Estado remoto. Primera consulta: `GET /api/v1/health/live`.                                                                             |
| openapi-fetch               | 0.17.0  | Cliente HTTP tipado desde el contrato (MIT). Sin `engines` ni peers; 1 dependencia: `openapi-typescript-helpers` 0.1.0.                 |
| react-hook-form             | 7.92.0  | Estado de formularios.                                                                                                                  |
| @hookform/resolvers         | 7.0.10  | Conecta Zod con React Hook Form. Peer `zod ^3.25 \|\| ^4`.                                                                              |
| zod                         | 4.6.7   | Esquemas de formularios. Mismo parche que el backend.                                                                                   |
| lucide-react                | 1.87.0  | Iconos (ISC).                                                                                                                           |
| @fontsource-variable/inter  | 5.3.0   | Inter variable autoalojada (fase 0.5.1). Licencia OFL-1.1 verificada en el paquete. Solo el subconjunto latino (48 KB).                 |
| dayjs                       | 1.11.23 | Fechas. Locale `es`.                                                                                                                    |
| decimal.js                  | 10.6.0  | Aritmética y validación exacta sobre importes DECIMAL/BIGINT como cadenas (`src/lib/money/` y `MoneyInput`/`MoneyDisplay`, fase 0.5.3). |

`@ant-design/cssinjs` no se declara como dependencia directa. `antd` 6.7.2 trae la 2.1.2; `@ant-design/nextjs-registry` la pide como peer (`>=1.0.0`) y npm resolvía para él la 2.2.0, con lo que quedaban **dos copias** y el servidor no emitía las variables raíz de Ant Design. Por eso `package.json` fija `overrides: { "@ant-design/cssinjs": "2.1.2" }` (fase 0.5.1, [ADR-003](decisions/ADR-003-preferencias-visuales.md)). Revisar el override al actualizar `antd` o el registro: con `npm ls @ant-design/cssinjs` debe verse una sola versión.

## Desarrollo

| Paquete                                                              | Versión                       | Motivo                                                                                                                                                   |
| -------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| typescript                                                           | 5.9.3                         | TypeScript 7.0.2 queda fuera: `eslint-config-next@16.5.0` exige `typescript <6.1.0`.                                                                     |
| @types/node                                                          | 24.19.4                       | Línea Node 24, igual que el backend. No se usó `@types/node` 26.                                                                                         |
| @types/react, @types/react-dom                                       | 19.3.3, 19.3.0                | Tipos de React 19.                                                                                                                                       |
| tailwindcss, @tailwindcss/postcss                                    | 4.3.5                         | Tailwind 4 por PostCSS. El generador de Next traía `@tailwindcss/turbopack`; se reemplazó por la integración PostCSS pedida.                             |
| postcss                                                              | 8.5.34                        | Requerido por `@tailwindcss/postcss`.                                                                                                                    |
| eslint                                                               | 10.16.0                       | Es la versión que genera `create-next-app` 16.5.0. Ver advertencias de peers más abajo.                                                                  |
| eslint-config-next                                                   | 16.5.0                        | Reglas de Next, React, hooks y accesibilidad. Peers `eslint >=9`, `typescript >=4.8.4 <6.1.0`.                                                           |
| eslint-config-prettier                                               | 10.1.9                        | Desactiva reglas que chocan con Prettier.                                                                                                                |
| prettier                                                             | 3.10.2                        | Formato.                                                                                                                                                 |
| vitest, @vitest/coverage-v8                                          | 5.1.2                         | Pruebas y cobertura. Node `^22.12 \|\| ^24 \|\| >=26`.                                                                                                   |
| vite                                                                 | 8.4.1                         | Peer obligatorio de Vitest 5, igual que en el backend.                                                                                                   |
| jsdom                                                                | 29.1.1                        | Ver nota abajo.                                                                                                                                          |
| @testing-library/react                                               | 16.3.3                        | Pruebas de componentes. Trae `@testing-library/dom` 10.4.2.                                                                                              |
| @testing-library/jest-dom                                            | 8.0.0                         | Matchers. Peer `vitest >=5 <6`.                                                                                                                          |
| @testing-library/user-event                                          | 14.6.14                       | Interacción de usuario.                                                                                                                                  |
| @playwright/test                                                     | 1.65.2                        | E2E (Apache-2.0). Solo se instala Chromium.                                                                                                              |
| storybook, @storybook/nextjs-vite                                    | 11.0.2                        | Catálogo visual aislado con Vite 8 y Next 16.5 (MIT, fase 0.5.2). Telemetría desactivada en `.storybook/main.ts`.                                        |
| @storybook/addon-docs, addon-a11y, addon-vitest                      | 11.0.2                        | Documentación/Autodocs, comprobación `axe-core` en panel y ejecución de stories con Vitest (MIT).                                                        |
| @vitest/browser, @vitest/browser-playwright                          | 5.1.2                         | Proveedor de navegador real en Chromium para `npm run test:storybook` (MIT, misma línea que Vitest 5.1.2).                                               |
| eslint-plugin-storybook                                              | 11.0.2                        | Reglas de ESLint para stories y `.storybook/` (MIT, peer ESLint `>=8`).                                                                                  |
| msw, msw-storybook-addon                                             | 2.15.0, 3.0.3                 | Simulación de `GET /api/v1/health/live` exclusivamente dentro de Storybook (MIT). Ver nota sobre MSW 3 abajo.                                            |
| openapi-typescript                                                   | 7.13.0                        | Genera `schema.ts` desde `contracts/openapi.json` (MIT). Peer `typescript ^5.x`. Sin `engines`. Última estable; el tag `next` es 7.0.0-rc.1 y no se usa. |
| husky, lint-staged, @commitlint/cli, @commitlint/config-conventional | 9.1.7, 17.6.3, 21.3.0, 21.3.0 | Hooks y Conventional Commits, igual que el backend. `lint-staged` exige Node `>=22.22.1`; `@commitlint` `>=22.12`.                                       |

### Decisiones y advertencias

- **Storybook 11 y `react-docgen` omitido (fase 0.5.2).** Se instaló `storybook` 11.0.2 (`latest`) con `@storybook/nextjs-vite` 11.0.2 (peers verificados: `next ^15 || ^16`, `react` 18/19, `vite ^6.3 || ^7 || ^8`, `typescript ^5.9 || ^6 || ^7`). No se instaló `react-docgen` (peer opcional) porque la documentación se redacta en MDX y `parameters.docs`, evitando tablas generadas con tipos internos de Ant Design. `@ant-design/cssinjs` se mantiene en una sola copia (`2.1.2`). Decisión completa en [ADR-004](decisions/ADR-004-storybook.md).
- **MSW 2.15.0 y no MSW 3.0.8.** `msw-storybook-addon` 3.0.3 fue publicado antes de MSW 3.0 y usa `onUnhandledRequest` (reemplazada en MSW 3 por `onUnhandledFrame`). Se fija `msw` 2.15.0 (última 2.x, MIT) hasta que el addon declare soporte explícito para MSW 3. El worker vive solo en `.storybook/public/mockServiceWorker.js` y nunca entra en la aplicación Next.js.

- **Contrato OpenAPI (fase 0.4).** `openapi-fetch` 0.17.0 y `openapi-typescript` 7.13.0 son las últimas versiones estables (`latest`); ambas MIT, sin scripts de instalación. `openapi-typescript` agrega 21 paquetes en total, él incluido (`@redocly/openapi-core`, `js-yaml`, `minimatch`, `parse-json`, entre otros) con licencias MIT, ISC, BlueOak-1.0.0, Apache-2.0 y Python-2.0 (`argparse`): permisivas, sin restricción de uso comercial. Solo se ejecutan en desarrollo y CI, no llegan al navegador. `npm audit`: 0 vulnerabilidades. No se actualizó ninguna otra dependencia. Distribución del contrato: [ADR-002](decisions/ADR-002-contrato-openapi-versionado.md).
- **jsdom 29.1.1 y no 31.0.1.** La 30 y la 31 exigen Node `^24.15.0`; esta máquina usa 24.11.0 y el backend, igual. La 29 acepta Node `>=24.0.0`. Se revisa al subir Node.
- **ESLint 10 y advertencias `ERESOLVE overriding peer dependency`.** `eslint-plugin-react`, `eslint-plugin-jsx-a11y` e `eslint-plugin-import` (dependencias de `eslint-config-next`) declaran peers hasta ESLint 9, y la última versión publicada de las tres sigue igual. npm instala sin error y avisa. Se comprobó que las reglas funcionan con ESLint 10 (por ejemplo, `react/jsx-key` detecta el caso de prueba). La alternativa, ESLint 9.39.5, es la línea de mantenimiento y npm la marca como no soportada. Se mantiene 10.16.0 y se revisa cuando los plugins amplíen su peer.
- **Next.js no activa `cacheComponents` ni React Compiler.** El generador los ofrece; no se habilitaron porque no hay necesidad y cambian el modelo de caché.
- **Locale de Ant Design.** Ant Design no trae `es_AR`; se usa `es_ES`. Day.js usa `es`. Los formatos propios de Argentina (moneda y separadores `es-AR`, fechas `DD/MM/YYYY`) se resuelven sobre cadenas en `src/lib/money/` (con `decimal.js`, sin `Number` ni `Intl` sobre el valor) y `src/lib/dates/civil-date.ts` (fase 0.5.3).
- **Inter (fase 0.5.1).** `@fontsource-variable/inter` 5.3.0 (`latest`) empaqueta la fuente Inter de The Inter Project Authors bajo SIL Open Font License 1.1: permite uso comercial, incrustación y redistribución con la fuente sin venderla por separado. Se carga con `next/font/local` desde `node_modules` (sin Google Fonts ni solicitudes externas) y solo se incluye el archivo `inter-latin-wght-normal.woff2`. Sin scripts de instalación ni dependencias.
- **Licencias.** Las dependencias directas son MIT, salvo `lucide-react` (ISC), `@fontsource-variable/inter` (OFL-1.1, es una fuente) y TypeScript y Playwright (Apache-2.0). Entre las transitivas hay `lightningcss` (MPL-2.0, Tailwind), `axe-core` (MPL-2.0, reglas de accesibilidad de ESLint) y las librerías nativas opcionales `@img/sharp-libvips-*` (LGPL-3.0-or-later, solo para `next/image`, que esta aplicación no usa). Ninguna es de pago ni restringe el uso comercial.
- **`npm audit`:** 0 vulnerabilidades al instalar.

## Compatibilidad

- macOS ARM64: probado (instalación, build, pruebas y E2E).
- Ubuntu Linux: ninguna dependencia limita el sistema; los binarios nativos (SWC, Lightning CSS, Tailwind oxide, Playwright) tienen variantes Linux. Se comprobará en la primera ejecución de CI.

## Pendientes de una fase posterior

No instaladas a propósito: Recharts, Zustand si hace falta, Serwist, Sentry. No se usarán Axios, Redux ni Prisma. Las fundaciones del Design System (fase 0.5.1), el catálogo aislado en Storybook (fase 0.5.2) y la biblioteca base de componentes empresariales reutilizables (fase 0.5.3) quedaron completadas sin sumar dependencias nuevas; siguen pendientes la identidad real de cada empresa y los módulos funcionales. MSW 3 se evaluará cuando `msw-storybook-addon` declare soporte explícito.
