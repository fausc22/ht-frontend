import { theme } from 'antd';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '@/theme/color';
import { createAntdTheme, type ThemeOptions } from '@/theme/create-theme';
import { BREAKPOINTS, CONTROL_HEIGHT, TABLE_ROW_HEIGHT } from '@/theme/tokens';
import { BRAND_IDS } from '@/theme/types';

const base: ThemeOptions = {
  appearance: 'light',
  density: 'normal',
  brand: 'ht-semillas',
  reducedMotion: false,
};

/** The real tokens Ant Design computes from the config (algorithms included). */
function tokensOf(options: Partial<ThemeOptions> = {}) {
  const config = createAntdTheme({ ...base, ...options });
  return theme.getDesignToken(config);
}

describe('createAntdTheme', () => {
  it('uses the CSS-variable mode with the shared key and no hash', () => {
    const config = createAntdTheme(base);

    expect(config.cssVar).toEqual({ key: 'erp' });
    expect(config.hashed).toBe(false);
  });

  it('is memoized per combination of options', () => {
    expect(createAntdTheme(base)).toBe(createAntdTheme({ ...base }));
    expect(createAntdTheme(base)).not.toBe(createAntdTheme({ ...base, density: 'compact' }));
  });

  it('resolves the light theme from the approved tokens', () => {
    const token = tokensOf();

    expect(token).toMatchObject({
      colorPrimary: '#39764F',
      colorBgLayout: '#F5F7FA',
      colorBgContainer: '#FFFFFF',
      colorText: '#1F2937',
      colorSuccess: '#237A46',
      colorWarning: '#996100',
      colorError: '#C53030',
      colorInfo: '#2563EB',
      fontSize: 14,
      controlHeight: CONTROL_HEIGHT.normal.md,
      borderRadius: 6,
      borderRadiusLG: 8,
    });
    expect(token.fontFamily).toContain('Inter');
  });

  it('resolves the dark theme with the approved accent and dark ink on solid colors', () => {
    const token = tokensOf({ appearance: 'dark' });

    expect(token).toMatchObject({
      colorPrimary: '#75B68B',
      colorBgLayout: '#111827',
      colorBgContainer: '#1F2937',
      colorText: '#F3F4F6',
      colorTextLightSolid: '#111827',
    });
  });

  it('switches the accent with the visual profile', () => {
    expect(tokensOf({ brand: 'mahonega' }).colorPrimary).toBe('#87633F');
    expect(tokensOf({ brand: 'mahonega', appearance: 'dark' }).colorPrimary).toBe('#C7A57C');
  });

  it('makes the compact density denser without shrinking the text', () => {
    const normal = tokensOf();
    const compact = tokensOf({ density: 'compact' });

    expect(normal.controlHeight).toBe(CONTROL_HEIGHT.normal.md);
    expect(compact.controlHeight).toBe(CONTROL_HEIGHT.compact.md);
    expect(compact.fontSize).toBe(14);
    expect(compact.padding).toBeLessThan(normal.padding);
  });

  it('disables motion when the user asks for less of it', () => {
    expect(tokensOf({ reducedMotion: true }).motion).toBe(false);
    expect(tokensOf({ reducedMotion: false }).motion).toBe(true);
  });

  it('passes every breakpoint to Ant Design instead of its hard-coded defaults', () => {
    const token = tokensOf();

    expect(token.screenXS).toBe(BREAKPOINTS.xs);
    expect(token.screenSM).toBe(BREAKPOINTS.sm);
    expect(token.screenMD).toBe(BREAKPOINTS.md);
    expect(token.screenLG).toBe(BREAKPOINTS.lg);
    expect(token.screenXL).toBe(BREAKPOINTS.xl);
    expect(token.screenXXL).toBe(BREAKPOINTS['2xl']);
  });

  it('sizes the table rows from the density, with the row at least the target height', () => {
    for (const density of ['normal', 'compact'] as const) {
      const config = createAntdTheme({ ...base, density });
      const cellPadding = config.components?.Table?.cellPaddingBlock;

      expect(cellPadding).toBeTypeOf('number');
      // 22px line + 1px border + padding on both sides.
      expect(22 + 1 + (cellPadding as number) * 2).toBe(TABLE_ROW_HEIGHT[density]);
    }
  });
});

describe.each(
  (['light', 'dark'] as const).flatMap((appearance) =>
    BRAND_IDS.map((brand) => ({ appearance, brand })),
  ),
)('Ant Design tokens keep AA contrast: $appearance / $brand', ({ appearance, brand }) => {
  const token = tokensOf({ appearance, brand });
  const surfaces = [token.colorBgLayout, token.colorBgContainer, token.colorBgElevated];

  it('keeps text, secondary text and placeholders readable', () => {
    for (const background of surfaces) {
      expect(contrastRatio(token.colorText, background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(token.colorTextSecondary, background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(token.colorTextPlaceholder, background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(token.colorTextDescription, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps the primary button readable in every state', () => {
    for (const state of [token.colorPrimary, token.colorPrimaryHover, token.colorPrimaryActive]) {
      expect(contrastRatio(token.colorTextLightSolid, state)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps the input border visible against the surface', () => {
    expect(contrastRatio(token.colorBorder, token.colorBgContainer)).toBeGreaterThanOrEqual(3);
  });
});
