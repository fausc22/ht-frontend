import { getBrand } from './brands';
import { mix } from './color';
import { createShadows, SCHEMES, TINT, type SchemeColors } from './tokens';
import type { BrandId, ResolvedAppearance } from './types';

/** A solid color and the states derived from it. */
export interface Tone {
  solid: string;
  hover: string;
  active: string;
  /** Tinted background. The solid color keeps >= 4.5:1 as text over it. */
  soft: string;
  softHover: string;
  border: string;
}

export interface Palette {
  appearance: ResolvedAppearance;
  scheme: SchemeColors;
  accent: Tone;
  success: Tone;
  warning: Tone;
  error: Tone;
  info: Tone;
  shadows: ReturnType<typeof createShadows>;
}

/**
 * Derives interaction states from a solid color.
 *
 * Ant Design's own algorithm lightens the hover state on the light theme, which drops the white
 * text on the provisional accents to 4.4:1 and 4.0:1, and darkens the pressed state on the dark
 * theme below 4.5:1 for dark ink. The states here move away from the text color instead, so the
 * text over a solid color always keeps its contrast.
 */
function createTone(
  solid: string,
  scheme: SchemeColors,
  appearance: ResolvedAppearance,
  softAmount: number,
): Tone {
  const dark = appearance === 'dark';
  return {
    solid,
    hover: dark ? mix(solid, '#FFFFFF', 0.1) : mix(solid, '#000000', 0.12),
    active: dark ? mix(solid, '#000000', 0.1) : mix(solid, '#000000', 0.24),
    soft: mix(scheme.surface, solid, softAmount),
    softHover: mix(scheme.surface, solid, softAmount * TINT.softHover),
    border: mix(scheme.surface, solid, TINT.border[appearance]),
  };
}

export function createPalette(appearance: ResolvedAppearance, brandId: BrandId): Palette {
  const scheme = SCHEMES[appearance];
  const toneSoft = TINT.toneSoft[appearance];
  return {
    appearance,
    scheme,
    accent: createTone(
      getBrand(brandId).accent[appearance],
      scheme,
      appearance,
      TINT.accentSoft[appearance],
    ),
    success: createTone(scheme.success, scheme, appearance, toneSoft),
    warning: createTone(scheme.warning, scheme, appearance, toneSoft),
    error: createTone(scheme.error, scheme, appearance, toneSoft),
    info: createTone(scheme.info, scheme, appearance, toneSoft),
    shadows: createShadows(scheme),
  };
}
