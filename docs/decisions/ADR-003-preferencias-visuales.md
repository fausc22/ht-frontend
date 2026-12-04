# ADR-003 — Tokens de diseño y preferencias visuales

- Estado: propuesta implementada en la Fase 0.5.1, pendiente de revisión por el responsable.
- Fecha: 2026-12-04.
- Referencia: ARQ-05 (Ant Design, Tailwind y estructura del frontend) y la fase 0.5 del plan. El identificador ADR-001 pertenece al backend; la numeración continúa sin reutilizarlo.

## Contexto

La fase 0.5.1 necesita tokens de diseño centralizados, tema claro y oscuro, densidad normal y compacta y dos perfiles visuales provisionales (HT Semillas y Mahonega), sin autenticación, empresa activa, permisos ni endpoints. Ant Design 6 y Tailwind 4 deben compartir los mismos valores, la primera respuesta del servidor debe salir ya con el tema correcto, y los Server Components deben conservarse.

## Decisión

### Fuente única y dos salidas

Los valores se escriben una vez en `src/theme/tokens.ts` y `src/theme/brands.ts` (hex, escalas, breakpoints). `palette.ts` deriva los estados. De ahí salen:

1. un `ThemeConfig` de Ant Design 6 en modo de variables CSS (`cssVar: { key: 'erp' }`, sin hash), con los algoritmos oficiales (por defecto u oscuro, compacto) y un algoritmo propio final;
2. un CSS estático de variables `--erp-*` que el layout emite en `<head>` y que `globals.css` expone a Tailwind con `@theme inline` (colores semánticos, tamaños, radios y sombras; la paleta por defecto de Tailwind se elimina).

El **algoritmo propio** es necesario porque Ant Design descarta los tokens semilla (`colorPrimary`, colores semánticos, `fontSize`, `controlHeight`) que se pasan en `token` y los recalcula con los algoritmos. Sin él, el acento oscuro aprobado se sustituía por otro derivado y la densidad compacta encogía la letra.

Los breakpoints se repiten como literales en `globals.css` porque Tailwind los compila en construcción; una prueba exige que coincidan con `BREAKPOINTS` y con los `screen*` de Ant Design.

### Estado visual y persistencia

- **React Context** (`ThemeProvider`), sin Zustand ni librería de temas. El estado son tres preferencias (`appearance`: claro, oscuro o sistema; `density`; `brand`).
- **Cookie propia `erp-ui`**, no `localStorage`: el servidor la lee con `cookies()` en el layout y emite `<html data-appearance data-density data-brand>` más el CSS de tokens en el primer HTML, de modo que no hay parpadeo ni script bloqueante ni `suppressHydrationWarning`. El layout pasa a ser dinámico (lee cookies por solicitud).
- La cookie guarda `appearance`, `density`, `brand` y `resolved` (el tema que el navegador pintó); `Path=/`, `Max-Age` de un año, `SameSite=Lax`, `Secure` bajo HTTPS. **Nunca** contiene sesión, tokens, empresa ni datos de negocio. Se valida campo a campo; un valor inválido vuelve al valor por defecto de ese campo.
- `resolved` existe para «Sistema»: el servidor no conoce `prefers-color-scheme`, así que recuerda lo último que pintó el navegador. El primer ciclo sin cookie se pinta en claro.
- `prefers-color-scheme` y `prefers-reduced-motion` se leen con `useSyncExternalStore`; el valor del servidor coincide con lo renderizado, por lo que la hidratación no difiere, y React corrige justo después si el navegador reporta otra cosa.
- Los atributos de `<html>` seleccionan las variables CSS: cambiar de tema, densidad o perfil restyliza la página sin volver a renderizar los componentes que solo usan Tailwind.

### El perfil visual no es la empresa activa

`brand` es una preferencia de aspecto. No filtra datos, no concede permisos y no se tomará como empresa activa. Los perfiles están marcados `provisional` y no incluyen logos: la «marca» es un par de iniciales. Cuando exista el contexto de empresa se decidirá cómo se relaciona con el perfil.

### Accesibilidad como requisito, no como ajuste posterior

Los pares de color se eligen y se prueban con la razón de contraste WCAG real. Esto produjo decisiones concretas: texto oscuro sobre los colores pastel del tema oscuro, estados hover y activo derivados por mezcla (los de Ant Design daban 4,4:1 y 4,0:1), borde de control con 3:1 contra superficie y lienzo, y tinte de hover limitado para que el color del acento siga leyéndose como texto sobre él. Con puntero táctil los controles miden siempre 44 px, sea cual sea la densidad.

### Tipografía

Inter variable, subconjunto latino, autoalojada con `next/font/local` desde `@fontsource-variable/inter` 5.3.0 (licencia **OFL-1.1**, verificada en el `LICENSE` del paquete y en su `package.json`). Sin Google Fonts ni solicitudes externas.

### Dependencias

- Se añade `@fontsource-variable/inter` 5.3.0 (producción).
- Se añade en `package.json` `overrides: { "@ant-design/cssinjs": "2.1.2" }`. Con el registro SSR, npm resolvía dos copias de `@ant-design/cssinjs` (la 2.2.0 para el registro y la 2.1.2 para `antd`); con dos copias, el servidor no emitía las variables raíz de Ant Design y la primera pintura salía sin estilo hasta hidratar. El override unifica en la versión de `antd`. Revisar al actualizar `antd` o `@ant-design/nextjs-registry`.

## Alternativas descartadas

- **Pasar solo `token` al `ConfigProvider`:** Ant Design descarta los tokens semilla; el acento y la densidad no se respetaban.
- **`localStorage` y un script en `<head>` para evitar el parpadeo:** requiere un script bloqueante y `suppressHydrationWarning`, y no está disponible en el servidor. La cookie permite el primer HTML correcto sin ellos.
- **Una librería de temas (`next-themes`) o Zustand:** añade una dependencia para tres valores que un Context cubre; ARQ reserva Zustand para estado de cliente que lo justifique.
- **Hex repetidos en `globals.css` y en el tema de Ant Design:** dos fuentes de verdad que divergen. Se descartó a favor de generar las variables desde los tokens.
- **Estados hover y activo de Ant Design:** no cumplen 4,5:1 con los acentos provisionales.
- **Mantener la paleta por defecto de Tailwind:** permite escribir colores fuera del sistema sin que nada lo detecte.

## Consecuencias

- El layout raíz es dinámico: cada solicitud lee la cookie. No hay generación estática de páginas que usen ese layout. Aceptable en esta etapa (la aplicación ya es dinámica por el cliente de API y el acceso por solicitud).
- Con «Sistema» puede haber un parpadeo si el sistema operativo cambió entre visitas; la primera visita sin cookie se pinta en claro. Detalle en el [documento del Design System](../design-system.md).
- Los valores de color son provisionales y esperan validación del responsable de cada empresa. Cambiarlos es editar `tokens.ts` o `brands.ts`.
- La cookie no es un secreto ni una credencial; si el navegador la altera, la validación la descarta campo a campo.
- Hay una dependencia de producción nueva y un override que se mantiene mientras `antd` y el registro difieran en `@ant-design/cssinjs`.
- Los componentes no deben usar colores literales: una prueba lo comprueba.
