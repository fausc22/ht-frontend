import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BRANDS } from '@/theme/brands';
import { contrastRatio, mix } from '@/theme/color';
import { createThemeCss } from '@/theme/css-variables';
import { createPalette, type Palette, type Tone } from '@/theme/palette';
import {
  BREAKPOINTS,
  CONTROL_HEIGHT,
  FONT_SIZE,
  FONT_VARIABLE,
  MIN_SUPPORTED_WIDTH,
  RADIUS,
  SCHEMES,
  SPACING_SCALE,
} from '@/theme/tokens';
import { BRAND_IDS, type ResolvedAppearance } from '@/theme/types';

const root = join(__dirname, '..');
const APPEARANCES: ResolvedAppearance[] = ['light', 'dark'];
const AA_TEXT = 4.5;
const AA_UI = 3;

const combinations = APPEARANCES.flatMap((appearance) =>
  BRAND_IDS.map((brand) => ({ appearance, brand, palette: createPalette(appearance, brand) })),
);

function tonesOf(palette: Palette): Array<[string, Tone]> {
  return [
    ['accent', palette.accent],
    ['success', palette.success],
    ['warning', palette.warning],
    ['error', palette.error],
    ['info', palette.info],
  ];
}

describe('approved color values', () => {
  it('keeps the light and dark neutrals defined for the phase', () => {
    expect(SCHEMES.light).toMatchObject({
      canvas: '#F5F7FA',
      surface: '#FFFFFF',
      text: '#1F2937',
      success: '#237A46',
      warning: '#996100',
      error: '#C53030',
      info: '#2563EB',
    });
    expect(SCHEMES.dark).toMatchObject({
      canvas: '#111827',
      surface: '#1F2937',
      text: '#F3F4F6',
      success: '#86D3A0',
      warning: '#F3C76B',
      error: '#FCA5A5',
      info: '#93C5FD',
    });
  });

  it('keeps the provisional accents of both visual profiles', () => {
    expect(BRANDS['ht-semillas'].accent).toEqual({ light: '#39764F', dark: '#75B68B' });
    expect(BRANDS.mahonega.accent).toEqual({ light: '#87633F', dark: '#C7A57C' });
    expect(Object.values(BRANDS).every((brand) => brand.provisional)).toBe(true);
    expect(Object.values(BRANDS).every((brand) => !('logo' in brand))).toBe(true);
  });
});

describe.each(combinations)('WCAG 2.2 AA contrast: $appearance / $brand', ({ palette }) => {
  const { scheme } = palette;

  it('keeps body text readable on every surface', () => {
    for (const background of [scheme.canvas, scheme.surface, scheme.raised]) {
      expect(contrastRatio(scheme.text, background)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(scheme.textSecondary, background)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(scheme.textMuted, background)).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it('keeps the text on a solid color readable in every state', () => {
    for (const [name, tone] of tonesOf(palette)) {
      for (const state of [tone.solid, tone.hover, tone.active]) {
        expect(
          contrastRatio(scheme.onSolid, state),
          `${name} ${state} under ${scheme.onSolid}`,
        ).toBeGreaterThanOrEqual(AA_TEXT);
      }
    }
  });

  it('keeps the solid color readable as text over the surfaces and over its own tint', () => {
    for (const [name, tone] of tonesOf(palette)) {
      for (const background of [scheme.canvas, scheme.surface, tone.soft, tone.softHover]) {
        expect(
          contrastRatio(tone.solid, background),
          `${name} text over ${background}`,
        ).toBeGreaterThanOrEqual(AA_TEXT);
      }
    }
  });

  it('keeps body text readable over every tinted background', () => {
    for (const [name, tone] of tonesOf(palette)) {
      expect(contrastRatio(scheme.text, tone.soft), name).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(scheme.text, tone.softHover), name).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it('keeps control borders and the focus ring visible (>= 3:1)', () => {
    expect(contrastRatio(scheme.controlBorder, scheme.surface)).toBeGreaterThanOrEqual(AA_UI);
    expect(contrastRatio(scheme.controlBorder, scheme.canvas)).toBeGreaterThanOrEqual(AA_UI);
    expect(contrastRatio(palette.accent.solid, scheme.surface)).toBeGreaterThanOrEqual(AA_UI);
    expect(contrastRatio(palette.accent.solid, scheme.canvas)).toBeGreaterThanOrEqual(AA_UI);
  });

  it('separates the raised layer from the page (lighter on dark, shadow on light)', () => {
    if (palette.appearance === 'dark') {
      expect(scheme.raised).not.toBe(scheme.surface);
    }
    expect(palette.shadows.overlay).toContain('rgba(');
  });
});

describe('color helpers', () => {
  it('computes the WCAG ratio', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });

  it('mixes two colors', () => {
    expect(mix('#000000', '#FFFFFF', 0.5).toLowerCase()).toBe('#808080');
    expect(mix('#112233', '#FFFFFF', 0).toLowerCase()).toBe('#112233');
  });
});

describe('scales', () => {
  it('uses a spacing scale built on a 4px unit', () => {
    expect(SPACING_SCALE.every((value) => value % 4 === 0)).toBe(true);
    expect([...SPACING_SCALE]).toEqual([...SPACING_SCALE].sort((a, b) => a - b));
  });

  it('defines a compact density strictly denser than the normal one', () => {
    expect(CONTROL_HEIGHT.compact.md).toBeLessThan(CONTROL_HEIGHT.normal.md);
    expect(CONTROL_HEIGHT.compact.sm).toBeLessThan(CONTROL_HEIGHT.normal.sm);
  });

  it('gives touch pointers targets of at least 44px', () => {
    expect(CONTROL_HEIGHT.touch.md).toBeGreaterThanOrEqual(44);
    expect(CONTROL_HEIGHT.touch.lg).toBeGreaterThanOrEqual(44);
  });

  it('keeps the body text at 14px and the radii small', () => {
    expect(FONT_SIZE.body).toBe(14);
    expect(RADIUS.control).toBeLessThanOrEqual(8);
    expect(RADIUS.card).toBeLessThanOrEqual(8);
  });

  it('declares increasing breakpoints above the 320px floor', () => {
    const values = Object.values(BREAKPOINTS);

    expect(MIN_SUPPORTED_WIDTH).toBe(320);
    expect(values).toEqual([...values].sort((a, b) => a - b));
    expect(values[0]).toBeGreaterThan(MIN_SUPPORTED_WIDTH);
  });
});

describe('Tailwind and Ant Design share one source', () => {
  const css = readFileSync(join(root, 'src/app/globals.css'), 'utf8');

  it('mirrors the breakpoints in globals.css', () => {
    const declared = Object.fromEntries(
      [...css.matchAll(/--breakpoint-([\w]+):\s*(\d+)px/g)].map(([, name, value]) => [
        name,
        Number(value),
      ]),
    );

    expect(declared).toEqual(BREAKPOINTS);
  });

  it('removes the default Tailwind palette so only semantic colors exist', () => {
    expect(css).toMatch(/--color-\*:\s*initial/);
  });

  it('writes no hex color in globals.css', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });

  it('declares the layer order that lets utilities win over Ant Design without !important', () => {
    expect(css).toMatch(/@layer\s+theme,\s*base,\s*antd,\s*components,\s*utilities/);
    expect(css).not.toMatch(/!important\s*[;}]/);
  });

  it('loads the font through the same variable the tokens expect', () => {
    const font = readFileSync(join(root, 'src/theme/font.ts'), 'utf8');
    const layout = readFileSync(join(root, 'src/app/layout.tsx'), 'utf8');

    expect(font).toContain(`variable: '${FONT_VARIABLE}'`);
    expect(font).toContain('@fontsource-variable/inter');
    expect(layout).toContain("from '@/theme/font'");
    expect(layout).toContain('inter.variable');
  });
});

describe('createThemeCss', () => {
  const css = createThemeCss();

  it('declares one block per scheme and brand, per density and for touch pointers', () => {
    for (const appearance of APPEARANCES) {
      for (const brand of BRAND_IDS) {
        expect(css).toContain(`html[data-appearance='${appearance}'][data-brand='${brand}']`);
      }
    }
    expect(css).toContain("html[data-density='normal']");
    expect(css).toContain("html[data-density='compact']");
    expect(css).toContain('@media (pointer:coarse)');
    expect(css).toContain('html .erp{--ant-control-height:44px');
  });

  it('exposes the accents of every profile and no broken value', () => {
    for (const hex of ['#39764F', '#75B68B', '#87633F', '#C7A57C']) {
      expect(css.toLowerCase()).toContain(hex.toLowerCase());
    }
    expect(css).not.toMatch(/undefined|NaN|\[object/);
  });

  it('does not depend on user input (no braces or tags that could break out of <style>)', () => {
    expect(css).not.toContain('</style');
    expect(css).not.toContain('<script');
  });
});

describe('no hard-coded colors outside src/theme', () => {
  function sourceFiles(directory: string): string[] {
    return readdirSync(directory).flatMap((entry) => {
      const path = join(directory, entry);
      if (statSync(path).isDirectory()) return sourceFiles(path);
      return /\.(ts|tsx|css)$/.test(entry) ? [path] : [];
    });
  }

  const files = sourceFiles(join(root, 'src')).filter((file) => {
    const path = relative(root, file);
    return !path.startsWith('src/theme/') && !path.startsWith('src/lib/api/generated');
  });

  it('finds the sources it is supposed to scan', () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it.each(files.map((file) => [relative(root, file), file]))('%s', (_name, file) => {
    const source = readFileSync(file as string, 'utf8');

    expect(source).not.toMatch(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/);
    expect(source).not.toMatch(/\b(?:rgb|hsl)a?\(/);
    expect(source).not.toMatch(
      /\b(?:bg|text|border|ring|fill|stroke)-(?:red|green|blue|gray|grey|neutral|slate|zinc|stone|amber|yellow|orange|emerald|teal|sky|indigo|violet|purple|pink|rose)-\d{2,3}\b/,
    );
  });
});
