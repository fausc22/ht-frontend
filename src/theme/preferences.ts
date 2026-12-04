import {
  APPEARANCES,
  BRAND_IDS,
  DENSITIES,
  type Appearance,
  type BrandId,
  type Density,
  type ResolvedAppearance,
  type StoredUiPreferences,
  type UiPreferences,
} from './types';

/**
 * Persistence of the visual preferences.
 *
 * Only presentation is stored: appearance, density and brand profile, plus the last scheme the
 * browser reported for `system`. No authentication data, no company, no business data. The
 * cookie is readable by the server so the first paint already has the right theme.
 */

export const PREFERENCES_COOKIE = 'erp-ui';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export const DEFAULT_PREFERENCES: UiPreferences = {
  appearance: 'light',
  density: 'normal',
  brand: 'ht-semillas',
};

export const DEFAULT_RESOLVED_APPEARANCE: ResolvedAppearance = 'light';

function pick<T extends string>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.find((candidate) => candidate === value) ?? fallback;
}

export function resolveAppearance(
  appearance: Appearance,
  systemScheme: ResolvedAppearance,
): ResolvedAppearance {
  return appearance === 'system' ? systemScheme : appearance;
}

/**
 * Reads the cookie value. Anything missing, malformed or unknown falls back to the default of
 * that field, so a corrupted cookie can never break rendering.
 */
export function parseStoredPreferences(raw: string | null | undefined): StoredUiPreferences {
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(raw ?? '');
  } catch {
    params = new URLSearchParams();
  }
  const appearance: Appearance = pick(
    APPEARANCES,
    params.get('appearance'),
    DEFAULT_PREFERENCES.appearance,
  );
  const density: Density = pick(DENSITIES, params.get('density'), DEFAULT_PREFERENCES.density);
  const brand: BrandId = pick(BRAND_IDS, params.get('brand'), DEFAULT_PREFERENCES.brand);
  const resolved: ResolvedAppearance = pick(
    ['light', 'dark'] as const,
    params.get('resolved'),
    DEFAULT_RESOLVED_APPEARANCE,
  );
  return { preferences: { appearance, density, brand }, resolved };
}

export function serializePreferences(stored: StoredUiPreferences): string {
  const { appearance, density, brand } = stored.preferences;
  return new URLSearchParams({
    appearance,
    density,
    brand,
    resolved: stored.resolved,
  }).toString();
}

/** Full `document.cookie` assignment. `Secure` is added on HTTPS. */
export function buildPreferencesCookie(stored: StoredUiPreferences, secure: boolean): string {
  const attributes = ['Path=/', `Max-Age=${ONE_YEAR_SECONDS}`, 'SameSite=Lax'];
  if (secure) attributes.push('Secure');
  return `${PREFERENCES_COOKIE}=${serializePreferences(stored)}; ${attributes.join('; ')}`;
}
