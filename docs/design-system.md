# Design System — fundaciones, catálogo visual y componentes empresariales (fases 0.5.1 – 0.5.3)

Estado: **fundaciones, catálogo visual en Storybook 11 y biblioteca base de componentes empresariales reutilizables**, sin lógica comercial, autenticación ni empresa activa. La fase 0.5.1 define los _design tokens_, los temas, la densidad y los perfiles visuales provisionales de HT Semillas y Mahonega (`ADR-003`); la fase 0.5.2 agrega el catálogo interactivo y aislado en Storybook (`ADR-004`); la fase 0.5.3 incorpora 16 componentes reutilizables en `src/components/{ui,layouts,feedback,tables,forms}` y helpers puros de dinero y fechas civiles en `src/lib/{money,dates}`, sin agregar dependencias nuevas.

La pantalla `/` sigue siendo un **laboratorio visual interno**: ejercita los tokens con componentes nativos de Ant Design y datos ficticios. No es el panel definitivo ni un dashboard. El catálogo completo de fundaciones, los 21 componentes nativos de Ant Design, los patrones mínimos (con `Barra de acciones` componiendo `ActionToolbar`), la categoría `Componentes empresariales/…` y los estados de `BackendStatus` viven en `src/catalog/` y junto a cada componente, y se ejecutan en Storybook (`npm run storybook`, puerto `6006`).

## Dirección visual

ERP empresarial de uso diario: sobrio, denso y legible. Debe sentirse cercano a una aplicación de escritorio de gestión («Windows Forms»): pantallas de trabajo con formularios, tablas y acciones claras, no una web de marketing.

- Superficies planas, bordes finos y sombras mínimas. La elevación se expresa primero con borde y color de superficie, después con sombra.
- Radios pequeños (6 px controles, 8 px tarjetas). Nada de gradientes, vidrio ni animaciones decorativas.
- Color con significado: el acento marca la acción principal y la selección; verde, ámbar, rojo y azul son semánticos (éxito, advertencia, error, información). Nunca se comunica un estado **solo** con color: lleva icono y texto.
- Texto de 14 px como base, cifras tabulares en columnas numéricas.

## Principios de UX

1. **Claridad antes que decoración.** Cada elemento visible tiene una función.
2. **Operación repetitiva.** Atajos de teclado, foco visible y orden de tabulación lógico; los formularios se pueden completar sin mouse.
3. **Confirmación explícita** en operaciones destructivas (el modal de ejemplo lo muestra), con botón principal con etiqueta verbal («Eliminar»), no «Aceptar».
4. **El error está junto al campo**, en texto, con `role="alert"` e icono.
5. **Estados completos:** cada componente se revisa habilitado, deshabilitado, solo lectura, con error, cargando y vacío.
6. **El perfil visual no es autorización.** Cambiar de perfil cambia el aspecto, nada más.

## Fuente única de tokens

```text
src/theme/
  types.ts          tipos y listas (Appearance, Density, BrandId, ...)
  tokens.ts         valores base: escalas, tamaños, breakpoints y esquemas claro/oscuro (hex)
  brands.ts         perfiles visuales provisionales (marca de texto y acento)
  color.ts          mezcla de colores y razón de contraste WCAG
  palette.ts        deriva estados (hover, activo, tinte, borde) de cada color sólido
  create-theme.ts   ThemeConfig de Ant Design (algoritmos oficiales + restauración)
  css-variables.ts  las mismas decisiones como variables CSS `--erp-*`
  font.ts           única declaración de `next/font/local` (Inter), compartida por layout y Storybook
  preferences.ts    lectura, validación y serialización de las preferencias
src/providers/theme-provider.tsx   estado visual (React Context; `persist` para aislar Storybook)
src/app/globals.css                mapea Tailwind a las variables; sin colores hex
```

Los valores se escriben **una sola vez**, en `tokens.ts` y `brands.ts`. De ahí salen:

- el `ThemeConfig` de Ant Design (`createAntdTheme`), con el modo de variables CSS de Ant Design 6 (`cssVar: { key: 'erp' }`) y sin hash;
- el CSS estático `--erp-*` (`createThemeCss`), que se emite en `<head>` desde el layout y que Tailwind consume a través de `globals.css`.

Una prueba (`tests/theme-tokens.test.ts`) falla si aparece un color hex, `rgb()` o una clase de la paleta por defecto de Tailwind fuera de `src/theme/`, si `globals.css` contiene `!important` o un hex, o si los breakpoints de `globals.css` difieren de `BREAKPOINTS`.

### Cómo se integra con Ant Design 6

- Algoritmos oficiales: `defaultAlgorithm` o `darkAlgorithm`, más `compactAlgorithm` en densidad compacta, más un algoritmo propio final.
- **El algoritmo propio existe porque Ant Design ignora los tokens _semilla_ pasados en `token`** (`colorPrimary`, `colorSuccess`, `fontSize`, `controlHeight`…): los vuelve a calcular a partir de los algoritmos. Ese último algoritmo restaura desde la paleta el color primario, los semánticos, `fontSize` y las alturas de control, de modo que la densidad compacta no encoge el texto y el acento aprobado se respeta en el tema oscuro.
- Los tokens _alias_ (superficies, texto, bordes, estados) sí se pasan en `token` y prevalecen.
- Los `screen*` se pasan **todos** de forma explícita; los que se omiten quedan con los valores fijos de Ant Design.
- `createAntdTheme` memoiza por `apariencia|densidad|perfil|movimiento reducido`.

### Cómo se integra con Tailwind 4

`globals.css` declara `@theme inline` con colores **semánticos** (`bg-canvas`, `bg-surface`, `bg-raised`, `text-fg`, `text-fg-secondary`, `text-fg-muted`, `border-line`, `border-line-control`, `bg-accent`, `text-on-solid`, `bg-success-soft`, …), tamaños de texto (`text-page`, `text-section`, `text-subsection`, `text-body`, `text-caption`), radios (`rounded-control`, `rounded-card`) y sombras (`shadow-raised`, `shadow-overlay`), todos apuntando a variables `--erp-*`. La paleta por defecto de Tailwind se elimina (`--color-*: initial`): `bg-red-500` no existe y no se puede escribir por accidente. Sigue sin importarse Preflight.

## Paletas

Valores hex del esquema (fuente: `src/theme/tokens.ts`).

| Token                         | Claro     | Oscuro    |
| ----------------------------- | --------- | --------- |
| Lienzo (`canvas`)             | `#F5F7FA` | `#111827` |
| Superficie (`surface`)        | `#FFFFFF` | `#1F2937` |
| Superficie elevada (`raised`) | `#FFFFFF` | `#263244` |
| Texto                         | `#1F2937` | `#F3F4F6` |
| Texto secundario              | `#4B5563` | `#D1D5DB` |
| Texto auxiliar / marcador     | `#667085` | `#9CA3AF` |
| Divisor decorativo            | `#E2E6EB` | `#374151` |
| Borde de control              | `#7D8696` | `#8B93A0` |
| Texto sobre color sólido      | `#FFFFFF` | `#111827` |
| Éxito                         | `#237A46` | `#86D3A0` |
| Advertencia                   | `#996100` | `#F3C76B` |
| Error                         | `#C53030` | `#FCA5A5` |
| Información                   | `#2563EB` | `#93C5FD` |

La superficie elevada del tema oscuro (`#263244`) **es provisional**: la paleta aprobada no define una capa elevada y se necesitaba una para separar modales, menús y notificaciones del lienzo. En el tema claro la elevación la da la sombra.

El texto sobre un color sólido es oscuro en el tema oscuro porque los colores semánticos de ese tema son pasteles: el blanco sobre ellos da entre 1,6:1 y 2,4:1.

Los estados derivados (hover, activo, tinte suave, borde suave) los calcula `palette.ts` mezclando el color sólido: el hover y el activo se alejan del color del texto (claro: se oscurecen 12 % y 24 %; oscuro: se aclaran 10 % y se oscurecen 10 %); el tinte suave mezcla el color con la superficie (acento 10 % claro / 13 % oscuro; semánticos 6 % / 12 %; el hover del tinte multiplica por 1,2); el borde suave, 35 % / 40 %. Se calculan así porque los estados que genera Ant Design dejaban el texto blanco sobre los acentos provisionales en 4,4:1 y 4,0:1.

## Perfiles visuales (provisionales)

| Perfil      | Marca | Acento claro | Acento oscuro |
| ----------- | ----- | ------------ | ------------- |
| HT Semillas | `HT`  | `#39764F`    | `#75B68B`     |
| Mahonega    | `MH`  | `#87633F`    | `#C7A57C`     |

- **Todos los valores son provisionales** y están marcados con `provisional: true`. No hay logos, isotipos ni identidad oficial validada; la «marca» es un par de iniciales en un recuadro.
- El perfil solo afecta al acento (botón primario, selección, enlaces, foco). Los colores semánticos y las superficies son iguales en ambos perfiles.
- **El perfil visual no es la empresa activa.** No decide qué datos se ven ni qué se puede hacer. Cuando exista el contexto de empresa se vinculará a él; hasta entonces es una preferencia de aspecto.

## Tipografía

- **Inter** (variable, subconjunto latino, licencia OFL-1.1) autoalojada con `next/font/local` desde el paquete `@fontsource-variable/inter`. Sin Google Fonts ni solicitudes externas. Alternativas: `Segoe UI`, `system-ui`, `sans-serif`.
- Escala: página 24 px, sección 18 px, subtítulo 16 px, **cuerpo 14 px**, auxiliar 12 px. Interlineado del cuerpo 22 px; de los títulos, 1,3.
- Pesos: 400, 500, 600, 700.
- **Cifras tabulares** (`tabular-nums`) en cantidades e importes para que los dígitos se alineen. La prueba E2E mide que `1111111` y `8888888` ocupan el mismo ancho con cifras tabulares y distinto ancho sin ellas.
- Los importes que llegan del backend siguen siendo cadenas; la presentación no los convierte a `Number`.

## Dimensiones

| Concepto                       | Normal | Compacta |
| ------------------------------ | ------ | -------- |
| Alto de control (`md`)         | 36 px  | 32 px    |
| Alto de control pequeño (`sm`) | 30 px  | 28 px    |
| Alto de control grande (`lg`)  | 44 px  | 40 px    |
| Fila de tabla (objetivo)       | 44 px  | 36 px    |
| Relleno de tarjeta             | 16 px  | 12 px    |

Escala de espaciado: 4, 8, 12, 16, 24, 32, 48 px (unidad de 4 px). Layout futuro (valores reservados, aún sin usar): barra lateral 240 px expandida / 64 px colapsada, cabecera 56 px.

**La densidad compacta no reduce el tamaño del texto**: solo alturas y rellenos.

**Dispositivos táctiles.** Con `@media (pointer: coarse)` los controles miden siempre 44 / 40 / 48 px, **sea cual sea la densidad**. Ant Design calcula en JavaScript el relleno vertical de campos de texto, selector de fecha y número, por lo que `css-variables.ts` añade `min-height` explícito para ellos y para casillas y botones de opción (`.ant-checkbox-wrapper`, `.ant-radio-wrapper`). La prueba E2E con un dispositivo táctil emulado y densidad compacta verifica ≥ 44 px en botón, campo, selector de fecha, selector, casilla y botón de opción.

## Temas y apariencia

Tres opciones: **Claro**, **Oscuro** y **Sistema** (sigue `prefers-color-scheme`, en vivo).

- El tema pintado (`resolvedAppearance`) es siempre claro u oscuro; «Sistema» se resuelve contra el sistema operativo.
- El tema aplica a todo: Ant Design (incluidos los portales: modal, drawer, notificaciones, menús), Tailwind y el color de las barras del navegador (`color-scheme`).
- Sin parpadeo: el servidor lee la cookie y emite `<html data-appearance data-density data-brand>` y el CSS de tokens en el primer HTML. No hay script bloqueante ni `suppressHydrationWarning`.

### Persistencia (solo aspecto)

Cookie propia `erp-ui`: `appearance=…&density=…&brand=…&resolved=…`, `Path=/`, `Max-Age` de un año, `SameSite=Lax`, `Secure` bajo HTTPS. Contiene **únicamente** preferencias visuales: ni sesión, ni tokens, ni empresa, ni datos de negocio. Se valida campo a campo al leerla (un valor inválido vuelve al valor por defecto de ese campo) y no se escribe si no cambió. No se usa `localStorage`.

El campo `resolved` guarda el tema que el navegador pintó la última vez; así, con «Sistema», el servidor puede acertar el tema en la siguiente solicitud.

## Breakpoints

Una escala para Tailwind y para Ant Design (mínimo soportado: **320 px**):

| Nombre | Ancho   |
| ------ | ------- |
| `xs`   | 375 px  |
| `sm`   | 480 px  |
| `md`   | 768 px  |
| `lg`   | 1024 px |
| `xl`   | 1280 px |
| `2xl`  | 1440 px |
| `3xl`  | 1920 px |

Tailwind los compila en tiempo de construcción, así que `globals.css` los repite como literales; la prueba compara esa copia con `BREAKPOINTS` y con los `screen*` que recibe Ant Design.

## Accesibilidad (WCAG 2.2 AA)

Se verifica con pruebas automáticas (`tests/theme-tokens.test.ts`, `tests/theme-antd.test.ts`) que calculan la razón de contraste real sobre las paletas y sobre los tokens que Ant Design resuelve, y con pruebas E2E.

**Contraste medido** (mínimos exigidos: texto 4,5:1; bordes de controles y foco 3:1):

| Pareja                                                           | Claro       | Oscuro      |
| ---------------------------------------------------------------- | ----------- | ----------- |
| Texto / superficie                                               | 14,68       | 13,34       |
| Texto / lienzo                                                   | 13,68       | 16,12       |
| Texto secundario / superficie                                    | 7,56        | 9,96        |
| Texto auxiliar / lienzo (peor caso)                              | 4,64        | 6,99        |
| Texto auxiliar / superficie elevada                              | 4,97        | 5,10        |
| Borde de control / superficie                                    | 3,67        | 4,74        |
| Borde de control / lienzo                                        | 3,42        | 5,73        |
| Texto sobre acento sólido (HT / Mahonega)                        | 5,41 / 5,40 | 7,45 / 7,69 |
| Texto sobre acento, hover y activo (mínimo)                      | 6,55        | 6,09        |
| Texto sobre cualquier color sólido y estado (mín.)               | 5,17        | 6,09        |
| Color sólido como texto sobre superficie, lienzo y tintes (mín.) | 4,61        | 4,64        |
| Texto del cuerpo sobre cualquier tinte (mín.)                    | 12,51       | 9,50        |

Decisiones derivadas de la medición:

- Texto auxiliar, marcadores y texto terciario usan `#667085` (claro) y `#9CA3AF` (oscuro): los grises por defecto de Ant Design no llegaban a 4,5:1.
- El borde de los controles es más oscuro que el divisor decorativo: un borde de campo es un componente de interfaz y necesita 3:1 (el primer valor probado, `#8B93A0`, daba 2,9:1 sobre el lienzo claro y se corrigió).
- El tinte del hover del acento se limitó a 1,2 veces el tinte base: con 1,5 veces el acento como texto sobre él bajaba a 3,9:1 en los perfiles oscuros.

**Otros criterios verificados:**

- **Foco visible:** anillo de 2 px del color del acento con desplazamiento, para todo elemento enfocable (`:focus-visible` global) y el que dibuja Ant Design en sus controles; una prueba E2E recorre los controles con Tab y falla si alguno no muestra indicador.
- **Teclado:** enlace «Saltar al contenido» (primera parada, visible al enfocarlo, mueve el foco a `<main>`); grupos de opciones navegables con flechas; el modal atrapa el foco, se cierra con Escape y devuelve el foco al botón que lo abrió; el drawer se cierra con Escape y con su botón.
- **Movimiento reducido:** con `prefers-reduced-motion: reduce` los tokens de movimiento de Ant Design se desactivan (`motion: false`) y el indicador de carga propio no gira (`motion-safe:animate-spin`).
- **Tamaño de objetivo:** 24 px es el mínimo de WCAG 2.2 (criterio 2.5.8); este sistema apunta a 44 px en táctil (ver «Dimensiones»).
- **Zoom y reflujo:** sin desplazamiento horizontal de página a 320, 375, 768, 1280 y 1440 px, en ambos temas. Una ventana de 320 px de ancho equivale a ampliar al 400 % un escritorio de 1280 px. Las tablas anchas se desplazan dentro de su propio contenedor.
- **Información no solo por color:** etiquetas y alertas llevan icono y texto; el error de un campo, texto con `role="alert"`.
- **Idioma:** `lang="es-AR"`.

**No cubierto en esta fase:** auditoría con lector de pantalla real, pruebas en Firefox y Safari (solo Chromium), revisión de alto contraste forzado de Windows (`forced-colors`) y contraste de los gráficos (aún no hay).

## Patrones «Windows Forms» (referencia para fases siguientes)

Convenciones de pantalla de trabajo que se aplicarán al construir los módulos; el laboratorio ya las muestra con componentes nativos.

- **Barra de acciones** encima del contenido: acción principal a la izquierda (`Nuevo`), luego `Editar`, `Guardar`, `Imprimir`, `Exportar`. Icono de apoyo, etiqueta siempre visible.
- **Formulario** en una o dos columnas, etiqueta encima del campo, error debajo, obligatorios indicados en texto, no solo con asterisco de color.
- **Tabla de registros** con selección por casilla, columnas numéricas alineadas a la derecha y con cifras tabulares, estado como etiqueta con icono, desplazamiento horizontal contenido.
- **Detalle lateral** (drawer) para ver un registro sin salir del listado; **modal** solo para confirmaciones y tareas cortas.
- **Estados vacíos, de carga y de error** explícitos en cada lista.
- **Tablas y formularios de ejemplo** en `src/components/` siguen la convención de importes como cadenas y fechas civiles `DD/MM/AAAA` / `YYYY-MM-DD`, sin conversión a `Number` ni `toISOString()`.

## Biblioteca de componentes empresariales (fase 0.5.3)

Cada componente vive en un archivo propio sin barrels globales (`index.ts`) y exporta su componente junto a sus tipos públicos:

| Categoría                                       | Componentes                                                                 | Convenciones clave                                                                                                                                                                                                                                |
| ----------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Presentación (`src/components/ui/`)             | `PageHeader`, `StatusBadge`, `StatCard`                                     | Un único botón primario en cabecera; 5 tonos con icono Lucide + texto obligatorio; `StatCard` sin cálculo de variación ni semáforo                                                                                                                |
| Disposición (`src/components/layouts/`)         | `ActionToolbar`, `DetailDrawer`, `FormSection`                              | Máximo una acción `primary` (aviso en desarrollo si se pasan más) y menú «Más acciones» bajo `md`; drawer `min(480px, 100vw)` (`100vw` bajo `md`); `FormSection` sin estado propio                                                                |
| Retroalimentación (`src/components/feedback/`)  | `EmptyState`, `ErrorState`, `LoadingState`, `ConfirmDialog`                 | Distinción `empty` vs `filtered`; errores seguros con `requestId` y `onRetry`; carga accesible `role="status"` (`Skeleton` sin `<h3>` vacío); bloqueo contra doble confirmación mientras `confirming`                                             |
| Tablas (`src/components/tables/`)               | `DataTable<T>`                                                              | Controlada: `rows` es la página actual, `sorter: true` sin ordenamiento local, selección de cabecera acotada a la página visible, `getRowId` obligatorio, `scroll.x = 'max-content'` y modos móviles (`scroll`, `priority`, `cards` con fallback) |
| Formularios y filtros (`src/components/forms/`) | `FilterBar`, `SearchInput`, `MoneyDisplay`, `MoneyInput`, `DateRangeFilter` | `FilterBar` inline en `md+` y en `Drawer` bajo `md` sin tocar URL; `SearchInput` con debounce, Enter inmediato, botón limpiar de `24×24 px` y guarda IME; dinero con `Decimal.js`; fechas civiles `YYYY-MM-DD` / `DD/MM/YYYY`                     |

### Reglas de `DataTable` y extensiones diferidas

- `DataTable` no ordena, no filtra ni pagina en memoria; nunca recorta `rows`.
- El checkbox de cabecera marca o desmarca únicamente los identificadores de `rows` (página visible) y preserva la selección de otras páginas mantenida por el consumidor. No existe «seleccionar los N de la consulta»; de requerirse en un módulo futuro, será una acción explícita conectada al total del servidor fuera de este checkbox.
- El consumidor es dueño de `selectedIds`. Debe vaciar esa selección cuando cambia la empresa activa o el contexto de la consulta (filtros, empresa, conjunto de datos). `DataTable` no conoce esos contextos y no lo hace por sí mismo.
- Extensiones como edición inline, agrupación, exportación real, virtualización y reordenamiento de columnas quedan fuera de la base actual y se añadirán cuando un módulo concreto las requiera, no como props reservadas vacías.

### Precisión monetaria (`src/lib/money/`) y fechas civiles (`src/lib/dates/`)

- **Canónico:** `string | null` (`null` es vacío; `"0"` es cero explícito). Prohibido usar `Number`, `parseFloat` o `Intl.NumberFormat` sobre el valor (pierden precisión por encima de `Number.MAX_SAFE_INTEGER`).
- **`MoneyDisplay`:** `null`/`undefined` muestra «Sin importe»; una cadena no canónica muestra «Importe inválido». Moneda explícita (`ARS` → `$`, `USD` → `US$`, otro ISO 3 letras con su código), negativos `-$ 1.234,50`, `tabular-nums`, conservación de escala de origen cuando se omite `fractionDigits` y redondeo **solo visual** con `Decimal.ROUND_HALF_UP` (mitad se aleja de cero; no es regla contable).
- **`MoneyInput`:** sobre `Input` con `inputMode="decimal"` y `Decimal.js` (precisión 64). Estados intermedios (`-`, `1,`, `1.234,`) sin emitir valor inválido; sin reformateo de miles mientras se escribe para mantener cursor estable; si sobran decimales respecto de `maxScale`, queda en error sin recortar; política única de pegado (coma decimal con puntos de miles, varios puntos sin coma como miles, un punto con 1–2 dígitos como decimal, un punto con 3 dígitos como `1.234` ambiguo y rechazado).
- **`DateRangeFilter` y `civil-date.ts`:** parseo estricto `dayjs(valor, 'YYYY-MM-DD', true)` y emisión `YYYY-MM-DD` con presentación `DD/MM/YYYY`; prohibido `Date.toISOString()`.

## Patrones responsive (a construir)

- Barra lateral colapsable (64 px) en escritorio; en pantallas por debajo de `md`, menú en un drawer.
- Tablas: columnas prioritarias visibles y desplazamiento horizontal contenido; evaluar tarjeta por fila solo si el caso lo justifica.
- Formularios: dos columnas desde `md`, una columna por debajo.
- Drawer: `min(480px, 100vw)`: panel lateral en escritorio, casi pantalla completa en teléfonos.
- Objetivos táctiles de 44 px automáticos con puntero grueso.

## Cómo usar los tokens (convenciones)

- Colores y tamaños: clases semánticas de Tailwind (`bg-surface`, `text-fg-secondary`, `text-body`) o, en CSS, `var(--erp-…)`. En componentes de Ant Design, las props del propio componente y el tema; no se sobrescriben sus estilos internos.
- Prohibido: colores hex o `rgb()` fuera de `src/theme/`, clases de la paleta por defecto de Tailwind, `!important` y `style` con colores literales.
- Una utilidad de Tailwind sobre un componente de Ant Design gana sin `!important` por el orden de capas (`theme, base, antd, components, utilities`).
- Para leer o cambiar las preferencias en un Client Component: `useTheme()` (`appearance`, `density`, `brand`, `resolvedAppearance`, `reducedMotion`, `setAppearance`, `setDensity`, `setBrand`). Es estado de presentación; no usarlo para decidir permisos ni datos.
- Los Server Components siguen siendo Server Components: el estado visual vive solo en el provider cliente y en los atributos de `<html>`.

## Catálogo visual en Storybook (fase 0.5.2)

- **Aislamiento de preferencias:** `.storybook/preview.tsx` envuelve cada story con `StyleProvider layer` (`@ant-design/cssinjs`), los mismos `globals.css`, `createThemeCss()` e `inter` (`src/theme/font.ts`), y `AppProviders` con `persist={false}` (remonta al cambiar globals; nunca lee ni escribe la cookie `erp-ui`).
- **Barra superior en español:** `Tema` (`Claro`, `Oscuro`, `Sistema`), `Sistema` (`SO: Claro`, `SO: Oscuro` — instala un `matchMedia` acotado dentro del iframe cuando `Tema = Sistema`), `Perfil` (`HT Semillas`, `Mahonega` provisionales) y `Densidad` (`Normal`, `Compacta`).
- **Secciones:** `Fundaciones/…` (colores, tipografía, escalas, densidad/foco, iconografía), `Componentes/…` (los 21 controles nativos de Ant Design 6 con sus estados concretos), `Componentes empresariales/…` (los 16 componentes reutilizables propios con variantes y `play` functions), `Patrones/…` (`Barra de acciones` compuesta sobre `ActionToolbar`, grilla administrativa, validación React Hook Form + Zod, confirmación destructiva) y `Sistema/BackendStatus` (4 estados simulados con MSW 2 solo en Storybook).
- **Viewports y táctil:** incluye `320`, `375`, `430`, `768`, `1280`, `1440` y `1920 px`. Achicar el iframe no activa `@media (pointer: coarse)` ni simula un puntero táctil real; los objetivos táctiles de `44 px` se verifican en la suite Playwright.
- **Accesibilidad en Storybook:** el panel **Accessibility** (`axe-core`) está visible en todas las stories. Las stories nativas de Ant Design conservan `test: 'todo'` para dejar visibles limitaciones de terceros (como encabezados vacíos en `Skeleton` o el icono `allowClear` de 12×12 en `Input`); las fundaciones, patrones, flujos propios y todos los componentes de `Componentes empresariales/…` fijan `test: 'error'`. En los controles propios (`SearchInput` con botón limpiar de `24×24 px`, `LoadingState` con `Skeleton title={false}`), esas fallas se corrigieron en origen. Pasar `axe` no equivale a cumplimiento total de WCAG 2.2 AA.

## Verificación y capturas

- Vitest (`npm run test`): tokens, paletas, contraste, integración con Ant Design y Tailwind, preferencias y `ThemeProvider` (incluido `persist={false}` y sistema operativo simulado con `matchMedia`).
- Storybook (`npm run test:storybook`): `vitest.storybook.config.ts` con Chromium vía `@vitest/browser-playwright`; ejecuta render, funciones `play` y comprobaciones `axe`.
- Playwright (`npm run test:e2e`): temas, persistencia tras recargar, cambio de perfil, densidad, táctil, teclado, modal, drawer, errores de hidratación y consola, movimiento reducido, tipografía y ausencia de desplazamiento horizontal a 320/375/768/1280/1440 px.
- Capturas para revisión humana: `npm run test:visual-review` las guarda en `tmp/design-review/` y `npm run test:storybook-review` en `tmp/design-review/storybook/`. Esa carpeta está en `.gitignore` y **no se versiona**.

## Decisiones pendientes y limitaciones

- **Colores provisionales.** Los acentos de los perfiles, la superficie elevada oscura y la marca de texto requieren validación del responsable de cada empresa. No hay logos.
- **Posible parpadeo con «Sistema».** Si el sistema operativo cambia entre visitas, la primera respuesta del servidor puede pintar el tema anterior (`resolved` de la cookie) hasta que el navegador corrige tras la hidratación. La primera visita sin cookie se pinta en claro. Evitarlo del todo exigiría un script bloqueante en `<head>`; se descartó por ahora.
- **Override de `@ant-design/cssinjs`.** Con el registro SSR, npm instalaba dos copias de `@ant-design/cssinjs` (2.2.0 y 2.1.2) y el servidor no emitía las variables raíz de Ant Design (la primera carga salía sin estilo hasta hidratar). `package.json` fija `overrides: { "@ant-design/cssinjs": "2.1.2" }`, la versión de `antd`. Revisar al actualizar `antd` o el registro; ver [dependencias](dependencies.md).
- **Casillas y botones de opción en táctil y escritorio.** El área de `44 px` en táctil (`pointer: coarse`) se logra con `min-height` en el contenedor; la caja visual nativa de `Checkbox` de Ant Design mide `16 px` en puntero fino (escritorio). En el tema se amplía el área táctil bajo `pointer: coarse`; en las stories nuevas de `DataTable` con `a11y.test: 'error'` no dispara violación bajo `axe`, aunque en escenarios con checkboxes contiguos muy próximos en puntero fino la regla `target-size` aplica a la caja nativa de terceros (documentado sin desactivar la regla globalmente).
- **Solo Chromium** en E2E y `test:storybook`; Firefox y Safari quedan para una fase posterior.
- **El redondeo visual `ROUND_HALF_UP`** de `MoneyDisplay` es únicamente de presentación; no define la regla contable del ERP ni convierte monedas.
- **`MoneyInput` prioriza cursor estable:** los separadores de miles `es-AR` se aplican al salir del campo (`onBlur`) y no durante la escritura, aunque el valor canónico sí queda validado y normalizado al confirmar o salir.
- **Alto contraste forzado de Windows** sin revisar.
