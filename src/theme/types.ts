/**
 * Visual preference types. They describe presentation only: nothing here is an authorization,
 * a session or an active company.
 */

export const APPEARANCES = ['light', 'dark', 'system'] as const;
/** What the user chose. `system` follows the operating system. */
export type Appearance = (typeof APPEARANCES)[number];

/** What is actually painted. */
export type ResolvedAppearance = Exclude<Appearance, 'system'>;

export const DENSITIES = ['normal', 'compact'] as const;
export type Density = (typeof DENSITIES)[number];

export const BRAND_IDS = ['ht-semillas', 'mahonega'] as const;
export type BrandId = (typeof BRAND_IDS)[number];

export interface UiPreferences {
  appearance: Appearance;
  density: Density;
  brand: BrandId;
}

/**
 * What the `erp-ui` cookie holds. `resolved` is the last scheme the browser reported for
 * `system`; it lets the server render the right scheme on the first paint.
 */
export interface StoredUiPreferences {
  preferences: UiPreferences;
  resolved: ResolvedAppearance;
}

/** Visual identity of a company. Independent of the (future) active-company context. */
export interface BrandProfile {
  id: BrandId;
  displayName: string;
  /** Text placeholder shown where the logo will go. Never presented as an official logo. */
  mark: string;
  /** Accent color per scheme. Provisional: not a validated corporate identity. */
  accent: Record<ResolvedAppearance, string>;
  /** Logo URLs per scheme, when official assets exist. */
  logo?: Partial<Record<ResolvedAppearance, string>>;
  provisional: true;
}
