import { BRANDS } from './brands';
import { createPalette, type Palette, type Tone } from './palette';
import {
  ANT_CSS_VAR_KEY,
  CONTROL_HEIGHT,
  FONT_FAMILY,
  FONT_SIZE,
  FONT_WEIGHT,
  LAYOUT,
  LINE_HEIGHT,
  RADIUS,
  TABLE_ROW_HEIGHT,
} from './tokens';
import { BRAND_IDS, DENSITIES, type Density, type ResolvedAppearance } from './types';

/**
 * The same tokens as `--erp-*` custom properties, for Tailwind utilities and plain CSS.
 * `globals.css` maps Tailwind to these names; no hex value is written there.
 */

type Declarations = ReadonlyArray<readonly [name: string, value: string]>;

const px = (value: number) => `${value}px`;

function toneDeclarations(name: string, tone: Tone): Declarations {
  return [
    [`--erp-color-${name}`, tone.solid],
    [`--erp-color-${name}-hover`, tone.hover],
    [`--erp-color-${name}-active`, tone.active],
    [`--erp-color-${name}-soft`, tone.soft],
    [`--erp-color-${name}-soft-hover`, tone.softHover],
    [`--erp-color-${name}-border`, tone.border],
  ];
}

function colorDeclarations(palette: Palette): Declarations {
  const { scheme } = palette;
  return [
    ['color-scheme', palette.appearance],
    ['--erp-color-canvas', scheme.canvas],
    ['--erp-color-surface', scheme.surface],
    ['--erp-color-raised', scheme.raised],
    ['--erp-color-text', scheme.text],
    ['--erp-color-text-secondary', scheme.textSecondary],
    ['--erp-color-text-muted', scheme.textMuted],
    ['--erp-color-divider', scheme.divider],
    ['--erp-color-control-border', scheme.controlBorder],
    ['--erp-color-on-solid', scheme.onSolid],
    ...toneDeclarations('accent', palette.accent),
    ...toneDeclarations('success', palette.success),
    ...toneDeclarations('warning', palette.warning),
    ...toneDeclarations('error', palette.error),
    ...toneDeclarations('info', palette.info),
    ['--erp-shadow-raised', palette.shadows.raised],
    ['--erp-shadow-overlay', palette.shadows.overlay],
  ];
}

const staticDeclarations: Declarations = [
  ['--erp-font-sans', FONT_FAMILY.sans],
  ['--erp-font-mono', FONT_FAMILY.mono],
  ['--erp-font-size-caption', px(FONT_SIZE.caption)],
  ['--erp-font-size-body', px(FONT_SIZE.body)],
  ['--erp-font-size-subsection', px(FONT_SIZE.subsection)],
  ['--erp-font-size-section', px(FONT_SIZE.section)],
  ['--erp-font-size-page', px(FONT_SIZE.page)],
  ['--erp-line-height-body', String(LINE_HEIGHT.body)],
  ['--erp-line-height-heading', String(LINE_HEIGHT.heading)],
  ['--erp-font-weight-regular', String(FONT_WEIGHT.regular)],
  ['--erp-font-weight-medium', String(FONT_WEIGHT.medium)],
  ['--erp-font-weight-semibold', String(FONT_WEIGHT.semibold)],
  ['--erp-font-weight-bold', String(FONT_WEIGHT.bold)],
  ['--erp-radius-control', px(RADIUS.control)],
  ['--erp-radius-card', px(RADIUS.card)],
  ['--erp-sidebar-width-expanded', px(LAYOUT.sidebarExpanded)],
  ['--erp-sidebar-width-collapsed', px(LAYOUT.sidebarCollapsed)],
  ['--erp-header-height', px(LAYOUT.header)],
];

function densityDeclarations(heights: (typeof CONTROL_HEIGHT)[Density | 'touch']): Declarations {
  return [
    ['--erp-control-height', px(heights.md)],
    ['--erp-control-height-sm', px(heights.sm)],
    ['--erp-control-height-lg', px(heights.lg)],
  ];
}

function block(selector: string, declarations: Declarations): string {
  const body = declarations.map(([name, value]) => `${name}:${value};`).join('');
  return `${selector}{${body}}`;
}

/**
 * Selector that beats Ant Design's own declaration of its variables (`.erp{--ant-*}`): same
 * elements, one more type selector of specificity, so the order of the style tags is irrelevant.
 */
const ANT_ROOT = `html .${ANT_CSS_VAR_KEY}`;

const ANT_CONTROL_HEIGHT_OVERRIDES: Declarations = [
  ['--ant-control-height', px(CONTROL_HEIGHT.touch.md)],
  ['--ant-control-height-sm', px(CONTROL_HEIGHT.touch.sm)],
  ['--ant-control-height-lg', px(CONTROL_HEIGHT.touch.lg)],
];

/**
 * Ant Design computes the vertical padding of inputs, number inputs and pickers in JavaScript
 * from the control height, so the `--ant-control-height*` override above does not reach them.
 * On touch devices these controls get an explicit minimum height instead, and checkable
 * controls get a taller hit area. `align-items` keeps the content centered.
 */
const TOUCH_FIELDS = '.ant-input, .ant-input-affix-wrapper, .ant-input-number, .ant-picker';
const TOUCH_FIELDS_SM =
  '.ant-input-sm, .ant-input-affix-wrapper-sm, .ant-input-number-sm, .ant-picker-small';
const TOUCH_FIELDS_LG =
  '.ant-input-lg, .ant-input-affix-wrapper-lg, .ant-input-number-lg, .ant-picker-large';
const TOUCH_CHECKABLES = '.ant-checkbox-wrapper, .ant-radio-wrapper';

function touchTargetRules(): string {
  const scoped = (selectors: string) =>
    selectors
      .split(', ')
      .map((selector) => `html ${selector}`)
      .join(',');
  return [
    `${scoped(TOUCH_FIELDS)}{min-height:${px(CONTROL_HEIGHT.touch.md)}}`,
    `${scoped(TOUCH_FIELDS_SM)}{min-height:${px(CONTROL_HEIGHT.touch.sm)}}`,
    `${scoped(TOUCH_FIELDS_LG)}{min-height:${px(CONTROL_HEIGHT.touch.lg)}}`,
    `${scoped(TOUCH_CHECKABLES)}{min-height:${px(CONTROL_HEIGHT.touch.md)};align-items:center}`,
  ].join('');
}

function schemeSelector(appearance: ResolvedAppearance, brandId: string): string {
  return `html[data-appearance='${appearance}'][data-brand='${brandId}']`;
}

/**
 * The stylesheet with every token as a custom property. It is static (built from constants, no
 * user input) and rendered once in `<head>`. The `<html>` data attributes pick the scheme, the
 * brand and the density, so changing them restyles the page without a React render.
 *
 * Coarse pointers (touch) always get comfortable control sizes, whatever the density.
 */
export function createThemeCss(): string {
  const rules: string[] = [];

  const defaults = createPalette('light', BRAND_IDS[0]);
  rules.push(
    block(':root', [
      ...staticDeclarations,
      ...colorDeclarations(defaults),
      ...densityDeclarations(CONTROL_HEIGHT.normal),
      ['--erp-table-row-height', px(TABLE_ROW_HEIGHT.normal)],
    ]),
  );

  for (const appearance of ['light', 'dark'] as const) {
    for (const brand of BRAND_IDS) {
      rules.push(
        block(
          schemeSelector(appearance, BRANDS[brand].id),
          colorDeclarations(createPalette(appearance, brand)),
        ),
      );
    }
  }

  for (const density of DENSITIES) {
    rules.push(
      block(`html[data-density='${density}']`, [
        ...densityDeclarations(CONTROL_HEIGHT[density]),
        ['--erp-table-row-height', px(TABLE_ROW_HEIGHT[density])],
      ]),
    );
  }

  rules.push(
    `@media (pointer:coarse){${block('html[data-density]', densityDeclarations(CONTROL_HEIGHT.touch))}${block(ANT_ROOT, ANT_CONTROL_HEIGHT_OVERRIDES)}${touchTargetRules()}}`,
  );

  return rules.join('\n');
}
