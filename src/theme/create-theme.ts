import { theme, type ThemeConfig } from 'antd';
import { withAlpha } from './color';
import { createPalette, type Palette, type Tone } from './palette';
import {
  ANT_CSS_VAR_KEY,
  BREAKPOINTS,
  CARD_PADDING,
  CONTROL_HEIGHT,
  FONT_FAMILY,
  FONT_SIZE,
  FONT_WEIGHT,
  LINE_HEIGHT,
  RADIUS,
  TABLE_ROW_HEIGHT,
} from './tokens';
import type { BrandId, Density, ResolvedAppearance } from './types';

export interface ThemeOptions {
  appearance: ResolvedAppearance;
  density: Density;
  brand: BrandId;
  /** Turns Ant Design motion off (`prefers-reduced-motion: reduce`). */
  reducedMotion?: boolean;
}

type MappingAlgorithm = Exclude<NonNullable<ThemeConfig['algorithm']>, readonly unknown[]>;

/** Ant Design screen tokens: the same scale as Tailwind (`BREAKPOINTS`). */
function createScreenTokens() {
  const { xs, sm, md, lg, xl, '2xl': xxl, '3xl': xxxl } = BREAKPOINTS;
  return {
    screenXS: xs,
    screenXSMin: xs,
    screenXSMax: sm - 1,
    screenSM: sm,
    screenSMMin: sm,
    screenSMMax: md - 1,
    screenMD: md,
    screenMDMin: md,
    screenMDMax: lg - 1,
    screenLG: lg,
    screenLGMin: lg,
    screenLGMax: xl - 1,
    screenXL: xl,
    screenXLMin: xl,
    screenXLMax: xxl - 1,
    screenXXL: xxl,
    screenXXLMin: xxl,
    screenXXLMax: xxxl - 1,
    screenXXXL: xxxl,
    screenXXXLMin: xxxl,
  };
}

function textTokens(tone: Tone) {
  return { text: tone.solid, textHover: tone.hover, textActive: tone.active };
}

/**
 * Seed tokens (`fontSize`, `controlHeight`, the primary and semantic colors) cannot be overridden
 * through `token`: Ant Design discards those keys. Yet the algorithms rewrite them:
 * `compactAlgorithm` derives a 12 px text from a 14 px seed, and `darkAlgorithm` replaces the
 * approved accent and semantic colors with its own tints. A mapping algorithm applied after
 * them is the supported way to restore the approved values. Density changes the controls and the
 * spacing, not the text.
 */
function createRestoreAlgorithm(density: Density, palette: Palette): MappingAlgorithm {
  const heights = CONTROL_HEIGHT[density];
  return (seed, map) => ({
    ...(map ?? theme.defaultAlgorithm(seed)),
    fontSize: FONT_SIZE.body,
    controlHeight: heights.md,
    controlHeightSM: heights.sm,
    controlHeightLG: heights.lg,
    colorPrimary: palette.accent.solid,
    colorSuccess: palette.success.solid,
    colorWarning: palette.warning.solid,
    colorError: palette.error.solid,
    colorInfo: palette.info.solid,
  });
}

function buildTheme(options: Required<ThemeOptions>): ThemeConfig {
  const { appearance, density, brand, reducedMotion } = options;
  const palette = createPalette(appearance, brand);
  const { scheme, accent, success, warning, error, info, shadows } = palette;
  const accentText = textTokens(accent);
  const successText = textTokens(success);
  const warningText = textTokens(warning);
  const errorText = textTokens(error);
  const infoText = textTokens(info);

  // Row height = line box + 2 * padding + 1 px bottom border.
  const bodyLine = FONT_SIZE.body * LINE_HEIGHT.body;
  const cellPaddingBlock = (TABLE_ROW_HEIGHT[density] - bodyLine - 1) / 2;

  return {
    algorithm: [
      appearance === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
      ...(density === 'compact' ? [theme.compactAlgorithm] : []),
      createRestoreAlgorithm(density, palette),
    ],
    // `cssVar` keeps component styles stable when the scheme changes. The prefix stays the
    // default (`--ant-*`) so it never collides with the `--erp-*` page variables.
    cssVar: { key: ANT_CSS_VAR_KEY },
    hashed: false,
    token: {
      // Seeds: the algorithms derive fills and states from these.
      colorPrimary: accent.solid,
      colorSuccess: success.solid,
      colorWarning: warning.solid,
      colorError: error.solid,
      colorInfo: info.solid,
      colorTextBase: scheme.text,
      fontFamily: FONT_FAMILY.sans,
      fontFamilyCode: FONT_FAMILY.mono,
      fontSize: FONT_SIZE.body,
      borderRadius: RADIUS.control,
      controlHeight: CONTROL_HEIGHT.normal.md,
      motion: !reducedMotion,
      wireframe: false,

      // Overrides: applied after the algorithms.
      fontSizeSM: FONT_SIZE.caption,
      fontSizeLG: FONT_SIZE.subsection,
      fontSizeXL: FONT_SIZE.section,
      fontSizeHeading1: FONT_SIZE.page,
      fontSizeHeading2: FONT_SIZE.section,
      fontSizeHeading3: FONT_SIZE.subsection,
      fontSizeHeading4: FONT_SIZE.body,
      fontSizeHeading5: FONT_SIZE.body,
      lineHeight: LINE_HEIGHT.body,
      lineHeightLG: LINE_HEIGHT.body,
      lineHeightSM: LINE_HEIGHT.body,
      lineHeightHeading1: LINE_HEIGHT.heading,
      lineHeightHeading2: LINE_HEIGHT.heading,
      lineHeightHeading3: LINE_HEIGHT.heading,
      lineHeightHeading4: LINE_HEIGHT.heading,
      lineHeightHeading5: LINE_HEIGHT.heading,
      fontWeightStrong: FONT_WEIGHT.semibold,
      borderRadiusLG: RADIUS.card,
      borderRadiusSM: 4,
      ...createScreenTokens(),

      // Neutrals: the approved palette, not the algorithm's blue-tinted dark neutrals.
      colorBgLayout: scheme.canvas,
      colorBgContainer: scheme.surface,
      colorBgElevated: scheme.raised,
      colorText: scheme.text,
      colorTextHeading: scheme.text,
      colorTextSecondary: scheme.textSecondary,
      colorTextLabel: scheme.textSecondary,
      colorTextTertiary: scheme.textMuted,
      colorTextDescription: scheme.textMuted,
      colorTextPlaceholder: scheme.textMuted,
      colorBorder: scheme.controlBorder,
      colorBorderSecondary: scheme.divider,
      colorSplit: scheme.divider,
      colorBgSpotlight: appearance === 'dark' ? scheme.divider : withAlpha(scheme.text, 0.92),
      colorTextLightSolid: scheme.onSolid,

      // Accent, with the derived states described in `palette.ts`.
      colorPrimaryHover: accent.hover,
      colorPrimaryActive: accent.active,
      colorPrimaryBg: accent.soft,
      colorPrimaryBgHover: accent.softHover,
      // Ant Design draws the focus ring with this color: use the full accent.
      colorPrimaryBorder: accent.solid,
      colorPrimaryBorderHover: accent.hover,
      colorPrimaryText: accentText.text,
      colorPrimaryTextHover: accentText.textHover,
      colorPrimaryTextActive: accentText.textActive,
      colorLink: accent.solid,
      colorLinkHover: accent.hover,
      colorLinkActive: accent.active,
      controlOutline: withAlpha(accent.solid, appearance === 'dark' ? 0.3 : 0.25),

      // Semantic colors.
      colorSuccessHover: success.hover,
      colorSuccessActive: success.active,
      colorSuccessBg: success.soft,
      colorSuccessBgHover: success.softHover,
      colorSuccessBorder: success.border,
      colorSuccessBorderHover: success.solid,
      colorSuccessText: successText.text,
      colorSuccessTextHover: successText.textHover,
      colorSuccessTextActive: successText.textActive,
      colorWarningHover: warning.hover,
      colorWarningActive: warning.active,
      colorWarningBg: warning.soft,
      colorWarningBgHover: warning.softHover,
      colorWarningBorder: warning.border,
      colorWarningBorderHover: warning.solid,
      colorWarningText: warningText.text,
      colorWarningTextHover: warningText.textHover,
      colorWarningTextActive: warningText.textActive,
      colorErrorHover: error.hover,
      colorErrorActive: error.active,
      colorErrorBg: error.soft,
      colorErrorBgHover: error.softHover,
      colorErrorBorder: error.border,
      colorErrorBorderHover: error.solid,
      colorErrorText: errorText.text,
      colorErrorTextHover: errorText.textHover,
      colorErrorTextActive: errorText.textActive,
      colorInfoHover: info.hover,
      colorInfoActive: info.active,
      colorInfoBg: info.soft,
      colorInfoBgHover: info.softHover,
      colorInfoBorder: info.border,
      colorInfoBorderHover: info.solid,
      colorInfoText: infoText.text,
      colorInfoTextHover: infoText.textHover,
      colorInfoTextActive: infoText.textActive,

      // Elevation: borders first, one restrained shadow for overlays.
      boxShadow: shadows.overlay,
      boxShadowSecondary: shadows.overlay,
      boxShadowTertiary: shadows.raised,
    },
    components: {
      Button: {
        primaryShadow: 'none',
        defaultShadow: 'none',
        dangerShadow: 'none',
      },
      Card: {
        bodyPadding: CARD_PADDING[density],
      },
      Table: {
        cellPaddingBlock,
        cellPaddingBlockMD: cellPaddingBlock,
        cellPaddingBlockSM: cellPaddingBlock,
      },
      // Tooltips are inverted surfaces: keep their own text color instead of `onSolid`.
      Tooltip: {
        colorTextLightSolid: scheme.text,
      },
    },
  };
}

const cache = new Map<string, ThemeConfig>();

/**
 * Builds the Ant Design theme for a resolved appearance, density and brand.
 *
 * Seeds go through the official algorithms (`defaultAlgorithm` or `darkAlgorithm`, plus
 * `compactAlgorithm`). The overrides after them pin what the algorithms cannot guarantee: the
 * approved neutrals, the accent, the contrast of interaction states and the typography.
 * The result is memoized: the set of combinations is small and a stable object avoids
 * recomputing Ant Design's token cache.
 */
export function createAntdTheme(options: ThemeOptions): ThemeConfig {
  const resolved = { reducedMotion: false, ...options };
  const key = `${resolved.appearance}|${resolved.density}|${resolved.brand}|${resolved.reducedMotion}`;
  let config = cache.get(key);
  if (config === undefined) {
    config = buildTheme(resolved);
    cache.set(key, config);
  }
  return config;
}
