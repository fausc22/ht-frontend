# Normas comunes del ERP

## Autoridad y alcance

Arquitectura v1.0 aprobada; requerimientos empresariales aún pendientes de validación. Dos repositorios Git independientes, npm, sin monorepo ni paquete compartido. Obsidian es la fuente de diseño; docs/architecture conserva una instantánea de referencia, no una segunda fuente editable. Ante contradicciones, detenerse y pedir decisión. No inventar requisitos, permisos reales, reglas fiscales ni modelos comerciales. La fase actual permite fundaciones locales y Core mínimo previa aprobación; no migrar datos reales ni desarrollar circuitos comerciales.

## Flujo de trabajo

1. Leer AGENTS.md, las reglas pertinentes y documentos relacionados antes de proponer cambios.
2. Inspeccionar estado Git y archivos existentes; preservar cambios del usuario. Presentar plan, archivos afectados, riesgos y pruebas; esperar aprobación para cambios relevantes.
3. Implementar en incrementos pequeños, sin refactorizaciones ajenas. No ejecutar comandos destructivos, instalaciones globales, commits, pushes, despliegues ni migraciones sin autorización específica.
4. Ejecutar comprobaciones disponibles; reportar comandos, resultados, fallos y pendientes. No afirmar que se ejecutaron pruebas inexistentes.
5. Documentar decisiones nuevas mediante ADR aprobado; actualizar contratos y pruebas junto con el cambio.

## Restricciones

Única contratación adicional: VPS. Servicios gratuitos sujetos a licencia comercial, cuotas y aprobación; nunca habilitar sobrecostos. Sin Docker, Redis, BullMQ, Kafka, microservicios, Kubernetes ni event sourcing generalizado. Incorporar herramientas cuando exista necesidad. No exponer secretos, datos reales, certificados, respaldos ni credenciales a Git, logs o IA. Usar fixtures sintéticos. No acceder a otros proyectos. TypeScript strict; nombres técnicos en inglés, dominio en español; interfaz es-AR. Evitar any, casts injustificados, abstracciones especulativas y duplicación.

## Entrega

main durante desarrollo inicial; staging y main al preparar producción. Staging automático bajo demanda; producción manual. No crear ramas ni publicar cambios sin autorización. Commits convencionales. CI debe comprobar lint, typecheck, tests, build y contratos según disponibilidad. Cada cambio debe contemplar seguridad, aislamiento, errores, pruebas, documentación y aceptación funcional cuando corresponda.

## Frontend

### Estructura y componentes

`src/app` (rutas), `src/components` (`ui`, `layouts`, `feedback`, `tables`, `forms`, además del laboratorio temporal), `src/providers`, `src/theme`, `src/lib/api`, `src/lib/money` y `src/lib/dates`; el resto de las carpetas de ARQ-05 (`features` de dominio, `hooks`, `stores`, `types`) se crean cuando tienen contenido. Cada componente reutilizable vive en su propio archivo y exporta su componente y tipos sin barrels globales (`index.ts`). Server Components por defecto. `'use client'` solo para estado, efectos, contexto o APIs del navegador, y lo más abajo posible del árbol. Sin lógica de negocio, Route Handlers ni Server Actions de negocio: el backend es la autoridad.

Las tablas reutilizables (`DataTable<T>`) son estrictamente controladas: reciben la página actual en `rows`, delegan orden y paginación al consumidor (`sorter: true`, nunca en memoria), requieren `getRowId` único y acotan la selección del checkbox de cabecera únicamente a la página visible. El consumidor debe reiniciar `selectedIds` cuando cambia la empresa activa o el contexto de la consulta; la tabla no conoce esos contextos. Extensiones como edición inline, virtualización, exportación o selección global de consulta quedan para el módulo que las necesite.

### Estilos: Ant Design y Tailwind

- Ant Design es la biblioteca de componentes. No se reimplementan componentes que ya ofrece.
- Tailwind CSS 4 se usa para layout, flex, grid, espaciado, responsive y utilidades complementarias.
- `globals.css` importa solo `theme.css` y `utilities.css` de Tailwind. **No se importa Preflight**: no hay un reset global que compita con Ant Design.
- Orden de capas CSS: `theme, base, antd, components, utilities`. `AntdRegistry` recibe `layer` y emite los estilos de Ant Design en `@layer antd`. Una utilidad de Tailwind sobre un componente de Ant Design gana sin `!important` (ejemplo: `className="rounded-none"` sobre un `Card`). Hay una prueba E2E que lo comprueba. No usar `!important`.
- Los estilos de Ant Design se renderizan en el servidor con `@ant-design/nextjs-registry`.
- Tokens: una sola fuente, `src/theme/` (`tokens.ts`, `brands.ts`, `palette.ts`). De ahí salen el tema de Ant Design (`create-theme.ts`) y las variables CSS `--erp-*` (`css-variables.ts`) que Tailwind consume en `globals.css`. No se escriben colores hex, `rgb()` ni clases de la paleta por defecto de Tailwind fuera de `src/theme/` (una prueba lo comprueba); en componentes se usan clases semánticas (`bg-surface`, `text-fg`, `text-body`, `rounded-control`) o las props de Ant Design. Detalle y valores en [design-system.md](design-system.md).
- Tema, densidad y perfil visual: claro, oscuro o sistema; normal o compacta; HT Semillas o Mahonega (provisionales). Se eligen con `useTheme()` y se guardan en la cookie `erp-ui` (solo aspecto: nunca sesión, tokens, empresa ni datos de negocio). El perfil visual no es la empresa activa. Ver [ADR-003](decisions/ADR-003-preferencias-visuales.md).
- Tipografía: Inter autoalojada con `next/font/local`; sin Google Fonts ni recursos externos. Cuerpo de 14 px; cifras tabulares (`tabular-nums`) en cantidades e importes.
- Accesibilidad (WCAG 2.2 AA): contraste mínimo de 4,5:1 para texto y 3:1 para bordes de controles y foco; foco visible; no comunicar estados solo con color; objetivos táctiles de 44 px con puntero grueso; respetar `prefers-reduced-motion`. Si se cambia un color, la prueba de contraste debe seguir en verde.

### Providers

`src/providers/app-providers.tsx` compone `QueryClientProvider`, `ThemeProvider` (estado visual en React Context, `src/providers/theme-provider.tsx`), `ConfigProvider` (locale `es_ES` y tema generado por `createAntdTheme`) y `App` de Ant Design. El `QueryClient` se crea con `useState` por árbol de React y nunca como singleton de módulo, para no compartir caché entre solicitudes del servidor. Valores iniciales: consultas con la política de reintentos de `src/lib/api/retry.ts` (ver «API y estado remoto»), `staleTime: 30 s`, sin refetch al enfocar la ventana; mutaciones sin reintentos. TanStack Query guarda estado remoto, nunca estado visual; el estado visual (tema, densidad, perfil) vive en `ThemeProvider` y en los atributos `data-*` de `<html>`. Todavía no hay autenticación, empresa activa ni Zustand.

### API y estado remoto

**Contrato.** El backend es la única fuente de verdad. El frontend versiona una copia (`contracts/openapi.json`) y su procedencia (`contracts/openapi.provenance.json`: hash `sha256`, ruta de origen y commit del backend si existe). Las importaciones son explícitas y locales:

```bash
npm run api:sync       # copia ../backend/openapi/openapi.json (OPENAPI_SOURCE=<ruta de archivo> para otro origen)
npm run api:generate   # regenera src/lib/api/generated/schema.ts, sin red
npm run api:check      # offline: contrato válido, hash coincidente y tipos idénticos a los generados
```

`api:check` solo usa archivos del frontend y corre en CI. **No prueba que la copia sea la última versión del backend**: solo `api:sync` contra un clon actualizado lo hace. No hay descarga remota, submódulos ni dependencias Git entre repositorios. `schema.ts` no se edita a mano ni se formatea a mano (lo regenera el script); `contracts/openapi.json` queda fuera de Prettier para conservar el hash. Si el backend cambia su contrato, sincronizar y regenerar en el mismo cambio; un cambio incompatible aparece como error de `npm run typecheck`. Decisión completa en [ADR-002](decisions/ADR-002-contrato-openapi-versionado.md).

**Mismo origen.** El navegador usa solo rutas relativas `/api/v1/...`. En producción Caddy envía `/api/v1` a Express y el resto a Next.js. En local, `rewrites()` de `next.config.ts` reproduce ese reparto hacia `INTERNAL_API_ORIGIN` (por defecto `http://127.0.0.1:3001`; variable privada del servidor, nunca `NEXT_PUBLIC_*`). Solo se aceptan orígenes `http` de loopback con puerto explícito; cualquier otro valor impide arrancar. El destino se lee al iniciar `next dev` y durante `next build`, y queda en `.next/routes-manifest.json`: `next start` no lo relee. No hay Route Handlers, BFF, CORS permisivo ni destinos que dependan de la solicitud.

**Cliente.** `src/lib/api/client.ts` crea el cliente de `openapi-fetch` sobre los `paths` generados (que ya incluyen `/api/v1`: el prefijo no se repite), con `credentials: 'same-origin'` para las futuras cookies de sesión HttpOnly. No guarda tokens, no usa `localStorage` ni mantiene estado por solicitud. Cada llamada conserva su tipado y se envuelve con `request()` (`src/lib/api/request.ts`), que devuelve el dato o lanza un `ApiError`:

```ts
queryFn: ({ signal }) =>
  request(() => apiClient.GET('/api/v1/health/live', { signal: withTimeout(signal, 5_000) })),
```

No hay un envoltorio genérico por recurso ni una fábrica de CRUD. En esta fase solo lo usan Client Components con TanStack Query. **Server Components:** consumir la API desde el servidor exige decidir el origen interno y propagar de forma segura las cookies de cada solicitud; hasta definirlo no existe cliente de servidor, ni caché de Next.js para datos privados.

**Errores.** `ApiError` (`src/lib/api/errors.ts`) distingue `http`, `network`, `timeout`, `cancelled` e `invalid_response`, y conserva `status`, `type`, `title`, `detail`, `code`, `requestId`, `errors` (de campos) y `retryAfterMs`. Los Problem Details (RFC 9457) se validan con Zod: un cuerpo sin ese formato, HTML o vacío no se asume válido ni se muestra. `userMessage` es siempre un texto en español elegido por `code` o por tipo; nunca se muestra `detail`, el cuerpo de la respuesta ni trazas. Una respuesta 500, 502, 503 o 504 **sin** Problem Details se considera backend no disponible (es lo que devuelve Next.js cuando Express está caído); con Problem Details el backend sí respondió y es un error de respuesta. No hay redirección automática ante 401 ni notificaciones globales: cada pantalla decide cómo presentarlo.

**Request ID.** `requestId` sale del cuerpo Problem Details y, si falta, de la cabecera `X-Request-ID`. Solo se acepta un identificador simple (`[A-Za-z0-9-]`, hasta 64 caracteres). El frontend no genera ni envía un identificador propio. No se envía a sistemas externos.

**TanStack Query.**

- Claves jerárquicas por dominio (`src/features/<dominio>/queries/keys.ts`), por ejemplo `['system', 'health', 'live']`. Las claves de datos de negocio incluirán la empresa activa cuando exista ese contexto, para que la caché no se cruce entre empresas; hoy no existe, y no se simula.
- Una query function recibe `signal` de TanStack Query y lo pasa al cliente: al desmontar o cancelar, la solicitud se aborta.
- Reintentos (`src/lib/api/retry.ts`): como máximo uno, solo ante fallo de conexión, timeout o 5xx. Nunca ante 4xx (incluido 429), respuesta inválida o cancelación. La espera respeta `Retry-After` (segundos o fecha, tope 30 s) y, si no existe, sube de forma exponencial. Las mutaciones no se reintentan.
- Invalidación: por clave jerárquica (`invalidateQueries({ queryKey: ['dominio'] })`). Al cerrar sesión o cambiar de empresa se limpiará la caché privada; todavía no hay sesión.
- Sin polling permanente, sin actualizaciones optimistas de confirmaciones financieras o de stock, sin caché persistente de datos de negocio.

**Primera consulta.** `src/features/system/` consulta `GET /api/v1/health/live` y la pantalla temporal muestra «Verificando conexión», «Backend disponible», «Backend no disponible» o «Error de respuesta», con un botón «Volver a comprobar». El resultado solo indica que el proceso HTTP del backend responde; no garantiza MySQL, autenticación ni módulos comerciales.

### Formularios

React Hook Form con `zodResolver` y esquemas Zod. Ant Design se usa como control visual (`Controller`), sin `Form` de Ant Design: un solo dueño del estado. `FormSection` agrupa visualmente sin mantener estado propio; `FilterBar` y `SearchInput` no leen ni mutan la URL. No se crea un framework propio de formularios.

### Idioma y formatos

`lang="es-AR"`. Ant Design con `es_ES` (no existe `es_AR`) y Day.js con `es`. Interfaz preparada para i18n sin una biblioteca todavía. Los importes DECIMAL y los valores BIGINT llegan del backend como **cadenas** (`string | null`) y se mantienen así: nunca `Number`, `parseFloat` o `Intl.NumberFormat` sobre el valor (pierden precisión por encima de `Number.MAX_SAFE_INTEGER`). `src/lib/money/` (`parse.ts`, `format.ts`) implementa parseo y formateo `es-AR` sobre cadenas con `decimal.js`; cualquier redondeo en `MoneyDisplay` (`ROUND_HALF_UP`) es solo visual y no define reglas contables. Las fechas civiles del calendario se manipulan con `src/lib/dates/civil-date.ts` (`YYYY-MM-DD` / `DD/MM/YYYY`), sin usar `Date.toISOString()`.

### Pruebas

Vitest, React Testing Library y jsdom para componentes, helpers y providers (`tests/**/*.test.{ts,tsx}`, `npm run test`; `npm run test:coverage` excluye `src/**/*.stories.tsx` y `src/catalog/**`, cubiertos en navegador por Storybook); Vitest Browser con Playwright Chromium para el catálogo de Storybook y sus `play` functions (`vitest.storybook.config.ts`, `npm run test:storybook`, separado de `npm run test`); Playwright con Chromium para flujos E2E en navegador real (`tests/e2e`, puerto `3100`). Las pruebas de `npm run test`, `npm run test:storybook` y `npm run test:e2e` no dependen del backend, de MySQL ni de servicios externos: Vitest sustituye `fetch` (`tests/helpers/http.ts`), Storybook usa MSW 2.15.0 aislado en `.storybook/` solo para `BackendStatus`, y Playwright simula las respuestas con `page.route` (`tests/e2e/backend-status.spec.ts`, rotulado como simulado). La integración real con el backend es `npm run test:integration`, un comando local fuera de CI. No hay snapshots masivos. Los Server Components asincrónicos se prueban con E2E, no con mocks en Vitest.

### Catálogo en Storybook

Las fundaciones, componentes nativos y patrones chicos viven en `src/catalog/` (fase 0.5.2, con `Barra de acciones` componiendo `ActionToolbar`); cada componente reutilizable propio lleva `*.stories.tsx` junto a su código bajo `Componentes empresariales/…` con `a11y: { test: 'error' }`. Storybook usa `AppProviders` con `persist={false}` (no escribe la cookie `erp-ui`) y un worker MSW confinado en `.storybook/public/mockServiceWorker.js` que nunca entra en `public/` de Next.js. Ver [ADR-004](decisions/ADR-004-storybook.md).

### Seguridad

Sin tokens en `localStorage`, sin JWT, sin secretos en `NEXT_PUBLIC_*`, sin acceso a MySQL, sin service workers ni caché offline en la aplicación Next.js (el worker de MSW vive únicamente en `.storybook/public/` y `staticDirs` de Storybook). La CSP no se define en Next.js: el CSS-in-JS de Ant Design y los scripts de Next la romperían; se resolverá con Caddy en el despliegue. La aplicación compila y corre sin backend. El mismo origen no sustituye los controles que siguen pendientes: CSRF, autorización por permiso y aislamiento por empresa los define el backend junto con la autenticación.

### Commits y hooks

Conventional Commits. `npm ci` instala Husky (`prepare`). `pre-commit` corre lint-staged (ESLint y Prettier sobre los archivos en stage) y `commit-msg` corre commitlint. No corren pruebas ni E2E. No usar `--no-verify` sin aprobación. `HUSKY=0` los desactiva en CI.
