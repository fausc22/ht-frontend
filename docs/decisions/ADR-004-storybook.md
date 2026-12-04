# ADR-004 — Storybook 11 como catálogo visual aislado

- Estado: propuesta implementada en la Fase 0.5.2, pendiente de revisión por el responsable.
- Fecha: 2026-12-04.
- Referencia: ARQ-05, [ADR-003](ADR-003-preferencias-visuales.md) y el catálogo visual de la fase 0.5.2. El identificador ADR-001 pertenece al backend; la numeración continúa sin reutilizarlo.

## Contexto

Con los tokens y providers establecidos en la fase 0.5.1, se necesita un catálogo visual independiente para documentar fundaciones, estados completos de los componentes nativos de Ant Design 6, patrones mínimos de trabajo e integración simulada de `BackendStatus`, sin depender del backend ni de la pantalla `/` de Next.js, y sin introducir librerías ni mocks en el bundle de producción de la aplicación.

## Decisión

### Storybook 11.0.2 con `@storybook/nextjs-vite`

Se adopta **Storybook 11.0.2** (`latest`) con el framework oficial **`@storybook/nextjs-vite` 11.0.2**, reutilizando Vite 8.4.1 ya presente por Vitest 5.1.2, Ant Design 6.7.2, Tailwind 4.3.5 y React 19.3.1, más los addons oficiales `@storybook/addon-docs`, `@storybook/addon-a11y` y `@storybook/addon-vitest` (con `@vitest/browser` y `@vitest/browser-playwright` 5.1.2) y `eslint-plugin-storybook` 11.0.2. La telemetría queda desactivada (`core.disableTelemetry: true`).

No se instalan `react-docgen` ni plugins de extracción automática de props: la documentación de los componentes nativos se redacta explícitamente en español en `parameters.docs` y MDX para evitar tablas ruidosas generadas sobre tipos internos de Ant Design.

### Tres límites de aislamiento que no estaban en ADR-003

1. **Storybook no escribe ni lee la cookie `erp-ui`.**
   `ThemeProvider` y `AppProviders` incorporan `persist?: boolean` (por defecto `true` en la aplicación real, `false` en `.storybook/preview.tsx`). Además, el decorator remonta el árbol del provider según la clave de las variables globales de la barra superior (`appearance`, `systemScheme`, `density`, `brand`) y envuelve las stories con `<StyleProvider layer>` de `@ant-design/cssinjs` más los mismos `globals.css`, `createThemeCss()` e `inter` (`src/theme/font.ts`). Cuando `Tema = Sistema`, `.storybook/preview.tsx` instala un `matchMedia` acotado a `prefers-color-scheme: dark` en el iframe y lo restaura al desmontar, permitiendo probar el modo «Sistema» sin depender del sistema operativo real del revisor y sin persistir cookies.

2. **El worker de MSW no entra en la aplicación Next.js.**
   Se incorpora **MSW 2.15.0** y **`msw-storybook-addon` 3.0.3** exclusivamente como `devDependencies` para las stories de `Sistema/BackendStatus`. El worker generado (`npx msw init .storybook/public --save`) vive en `.storybook/public/mockServiceWorker.js` (servido solo por `staticDirs: ['./public']` en Storybook) y **nunca** en `public/` de Next.js. Ningún archivo de `src/app/` registra Service Workers ni importa handlers de MSW. Los handlers en `.storybook/mocks/health.ts` tipan `HealthLive` y `ProblemDetails` directamente desde `src/lib/api/generated/schema.ts`.
   - **Por qué MSW 2.15.0 y no 3.0.8:** `msw-storybook-addon` 3.0.3 fue publicado antes de MSW 3.0 y utiliza `onUnhandledRequest`, API que MSW 3 reemplaza por `onUnhandledFrame`. Queda diferido hasta que el addon declare soporte explícito de MSW 3.

3. **Las pruebas de stories no se mezclan con `npm run test`.**
   `vitest.config.ts` (`npm run test`) conserva su alcance estricto en `jsdom` sobre `tests/**`. Las stories y sus funciones `play` corren en Chromium real mediante `vitest.storybook.config.ts` (`npm run test:storybook`) usando `@storybook/addon-vitest` y `@vitest/browser-playwright`, con dependencias de navegador preempaquetadas en `optimizeDeps.include` para evitar recargas de Vite en mitad de la corrida.

### Accesibilidad visible sin ocultar hallazgos de terceros

`@storybook/addon-a11y` evalúa reglas WCAG 2.0/2.1/2.2 A/AA y buenas prácticas. Por defecto en `.storybook/preview.tsx` usa `a11y.test: 'todo'` para mantener visibles las limitaciones propias de Ant Design (por ejemplo, encabezados vacíos en `Skeleton` o el tamaño de `allowClear` 12×12 en `Input`) sin romper CI por código de terceros, mientras que todas las fundaciones (`src/catalog/foundations/`), patrones (`src/catalog/patterns/`) y flujos propios con `play` fijan `a11y.test: 'error'` y fallan el build/test si introducen regresiones. Pasar `axe` no equivale por sí solo a cumplimiento total de WCAG 2.2 AA; las pruebas E2E de Playwright mantienen la verificación de objetivos táctiles (`pointer: coarse`), teclado y desbordamiento horizontal entre 320 y 1440 px.

### Organización del catálogo

Las fundaciones, componentes nativos de Ant Design, patrones de escritorio sobrio y el estado `BackendStatus` se ubican en `src/catalog/` durante esta fase porque no existen aún componentes reutilizables de negocio. Cuando se construyan componentes propios del ERP en etapas posteriores, cada componente colocará `Componente.stories.tsx` junto a su implementación.

## Alternativas descartadas

- **`@storybook/nextjs` con Webpack:** más lento para el catálogo y duplicaría la configuración de estilos frente a Vite 8 ya presente por Vitest.
- **Msw en `public/` de Next.js:** expondría un Service Worker en el árbol estático de la app real sin necesidad y complicaría el límite con `test:integration`.
- **Unificar `vitest.config.ts` con el proyecto browser de Storybook:** obligaría a acoplar la suite unitaria rápida en `jsdom` con el arranque de Chromium y el plugin de Storybook.
- **Silenciar reglas de `axe` por regla global:** ocultaría hallazgos reales de terceros que deben seguir visibles para su mitigación en envoltorios propios futuros.
- **Chromatic o publicación externa en esta fase:** fuera de alcance; `storybook-static` es un artefacto local de verificación y CI compila y ejecuta `test:storybook` sin publicar.

## Consecuencias

- Se agregan `devDependencies` de Storybook 11, `@vitest/browser*` 5.1.2, `eslint-plugin-storybook` 11.0.2, `msw` 2.15.0 y `msw-storybook-addon` 3.0.3 (`0` vulnerabilidades en `npm audit`). No cambia ninguna dependencia de producción ni el override de `@ant-design/cssinjs`.
- La declaración de `inter` (`next/font/local`) se centraliza en `src/theme/font.ts` y la comparten el layout de Next.js y `.storybook/preview.tsx`.
- `CI` ejecuta `npm run build-storybook` y `npm run test:storybook` en el job `verify` (con `timeout-minutes: 30`), sin servicios adicionales ni publicación.
- Reducir el viewport desde la barra de Storybook sirve para inspección visual responsive, pero no simula `@media (pointer: coarse)` ni sustituye la suite Playwright existente.
