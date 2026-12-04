# ADR-002 — Distribución del contrato OpenAPI al frontend

- Estado: propuesta implementada en la Fase 0.4, pendiente de revisión por el responsable.
- Fecha: 2026-12-04.
- Referencia: ARQ-05 (cliente generado desde OpenAPI con openapi-typescript y openapi-fetch), ARQ-06 (contrato versionado, no duplicar tipos manualmente) y ARQ-10 (Caddy envía `/api/v1` a Express). El identificador ADR-001 pertenece al repositorio del backend (contrato HTTP transversal); este registro continúa la numeración sin reutilizarlo.

## Contexto

Backend y frontend son repositorios independientes, sin monorepo ni paquete compartido. El backend genera `openapi/openapi.json` desde sus esquemas Zod y es la única fuente de verdad del contrato HTTP. El frontend necesita tipos TypeScript derivados de ese contrato y debe poder instalarse, compilarse y ejecutar CI sin tener el backend clonado ni acceso a un servidor remoto.

## Decisión

### Contrato

- El frontend versiona una **copia byte a byte** en `contracts/openapi.json` y un registro de procedencia en `contracts/openapi.provenance.json` (`source`, `sha256`, `backendCommit`, `backendContractUncommitted`).
- `npm run api:sync` copia el contrato desde el repositorio hermano (`../backend/openapi/openapi.json`; `OPENAPI_SOURCE` admite otra **ruta de archivo**, nunca una URL). Es una acción explícita; ningún build, prueba ni CI la ejecuta.
- El script valida antes de copiar: JSON válido, OpenAPI 3.1, `servers[0].url` igual a `/`, `GET /api/v1/health/live`, `ProblemDetails` con `requestId` y `HealthLive`. Un contrato faltante, inválido o incompatible detiene la sincronización sin tocar los archivos versionados.
- Si el backend ya tiene commits, se registra su `HEAD`. Hoy ninguno de los dos repositorios tiene commits, por lo que el campo es `null` y el contrato figura como no confirmado.
- `npm run api:generate` produce `src/lib/api/generated/schema.ts` con el binario local de `openapi-typescript`, sin red, y lo formatea con Prettier. El archivo generado no se edita a mano.
- `npm run api:check` solo lee archivos del frontend: valida el contrato, compara su hash con la procedencia y regenera los tipos en memoria para compararlos con el archivo versionado. CI lo ejecuta.

### Enrutamiento

- El navegador llama siempre a `/api/v1/...` en su propio origen. En producción, Caddy envía `/api/v1` a Express y el resto a Next.js (ARQ-10).
- En desarrollo y pruebas locales, `rewrites()` de `next.config.ts` reproduce ese reparto hacia `INTERNAL_API_ORIGIN` (por defecto `http://127.0.0.1:3001`). Es una variable privada del servidor, validada al cargar la configuración: solo `http://127.0.0.1:<puerto>` o `http://localhost:<puerto>`, sin credenciales, ruta, consulta ni fragmento. No existe `NEXT_PUBLIC_API_URL` y el destino nunca proviene de una solicitud.
- Los rewrites se evalúan al arrancar `next dev` y durante `next build`; el destino queda grabado en `.next/routes-manifest.json` y `next start` no relee la variable. Cambiar el destino de una compilación exige volver a compilar.
- No hay Route Handlers, BFF ni `proxy.ts`. Con Caddy delante, la regla de Next.js nunca interviene para `/api/v1`.

### Cliente

- `openapi-fetch` con los `paths` generados, `baseUrl` vacío y `credentials: 'same-origin'`. Solo Client Components con TanStack Query en esta fase.
- Un cliente HTTP para Server Components queda diferido: necesita decidir el origen interno y propagar de forma segura las cookies de cada solicitud. Hasta entonces no se comparte ningún estado de sesión entre solicitudes del servidor.

## Alternativas descartadas

- **Descargar el contrato en cada build o en CI:** acopla el frontend a la disponibilidad del backend y rompe la reproducibilidad.
- **Dependencia Git, submódulo o paquete npm compartido:** crea una dependencia entre repositorios que ARQ-01 descarta.
- **Escribir los tipos a mano:** duplicación que ARQ-06 prohíbe.
- **Destino del rewrite desde `NEXT_PUBLIC_*` o desde la solicitud:** expone la dirección interna o permite redirigir a destinos arbitrarios.
- **`proxy.ts` de Next.js 16 para leer el destino en tiempo de ejecución:** añade una pieza que en producción Caddy vuelve innecesaria.

## Consecuencias

- La copia puede quedar atrasada respecto del backend. `api:check` demuestra consistencia interna, no actualidad; solo `api:sync` contra un clon local actualizado la restablece. Quien cambie el contrato del backend debe sincronizar el frontend en el mismo cambio coordinado.
- Un cambio incompatible del contrato aparece como error de TypeScript tras `api:generate`, no en producción.
- La prueba de integración real (`npm run test:integration`) depende del clon del backend y no corre en CI. CI valida el contrato versionado y simula las respuestas del backend.
- El mismo origen no reemplaza CSRF, autorización ni aislamiento por empresa: esos controles siguen pendientes y deben definirse junto con la autenticación.
- Las claves de TanStack Query de datos de negocio deberán incluir la empresa activa cuando exista ese contexto.
