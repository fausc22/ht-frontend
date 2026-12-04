'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { getBrand } from '@/theme/brands';
import {
  buildPreferencesCookie,
  DEFAULT_PREFERENCES,
  DEFAULT_RESOLVED_APPEARANCE,
  resolveAppearance,
  serializePreferences,
} from '@/theme/preferences';
import type {
  Appearance,
  BrandId,
  BrandProfile,
  Density,
  ResolvedAppearance,
  UiPreferences,
} from '@/theme/types';

interface ThemeContextValue {
  preferences: UiPreferences;
  /** The scheme actually painted (`system` already resolved). */
  resolvedAppearance: ResolvedAppearance;
  reducedMotion: boolean;
  brand: BrandProfile;
  setAppearance: (appearance: Appearance) => void;
  setDensity: (density: Density) => void;
  setBrand: (brand: BrandId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const DARK_QUERY = '(prefers-color-scheme: dark)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Subscribes to a media query. The server snapshot is what the server rendered, so hydration
 * matches; React re-renders right after if the browser reports something else.
 */
function useMediaQuery(query: string, serverValue: boolean): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window.matchMedia !== 'function') return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );
  const getSnapshot = useCallback(
    () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
    [query],
  );
  return useSyncExternalStore(subscribe, getSnapshot, () => serverValue);
}

interface ThemeProviderProps {
  /** Validated preferences read from the cookie by the server. */
  initialPreferences?: UiPreferences;
  /** The scheme the server painted. */
  initialResolvedAppearance?: ResolvedAppearance;
  /**
   * Whether changes are persisted in the `erp-ui` cookie. Enabled in the real app; disabled
   * in isolated environments like Storybook so preview controls never overwrite app cookies.
   */
  persist?: boolean;
  children: ReactNode;
}

/**
 * Holds the visual preferences (appearance, density, brand profile). It only describes
 * presentation: it is not a session, a permission or an active company.
 */
export function ThemeProvider({
  initialPreferences = DEFAULT_PREFERENCES,
  initialResolvedAppearance = DEFAULT_RESOLVED_APPEARANCE,
  persist = true,
  children,
}: ThemeProviderProps) {
  const [preferences, setPreferences] = useState(initialPreferences);
  const systemDark = useMediaQuery(DARK_QUERY, initialResolvedAppearance === 'dark');
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY, false);

  const resolvedAppearance = resolveAppearance(
    preferences.appearance,
    systemDark ? 'dark' : 'light',
  );
  const { appearance, density, brand } = preferences;

  // Keeps the `<html>` attributes (which select the CSS variables) in step with the state.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.appearance = resolvedAppearance;
    root.dataset.density = density;
    root.dataset.brand = brand;
  }, [resolvedAppearance, density, brand]);

  // Persists the preference. Writes only when it differs from what the server already had.
  const persisted = useRef(
    serializePreferences({
      preferences: initialPreferences,
      resolved: initialResolvedAppearance,
    }),
  );
  useEffect(() => {
    if (!persist) return;
    const stored = { preferences: { appearance, density, brand }, resolved: resolvedAppearance };
    const serialized = serializePreferences(stored);
    if (serialized === persisted.current) return;
    persisted.current = serialized;
    document.cookie = buildPreferencesCookie(stored, window.location.protocol === 'https:');
  }, [persist, appearance, density, brand, resolvedAppearance]);

  const setAppearance = useCallback(
    (next: Appearance) => setPreferences((current) => ({ ...current, appearance: next })),
    [],
  );
  const setDensity = useCallback(
    (next: Density) => setPreferences((current) => ({ ...current, density: next })),
    [],
  );
  const setBrand = useCallback(
    (next: BrandId) => setPreferences((current) => ({ ...current, brand: next })),
    [],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      preferences,
      resolvedAppearance,
      reducedMotion,
      brand: getBrand(preferences.brand),
      setAppearance,
      setDensity,
      setBrand,
    }),
    [preferences, resolvedAppearance, reducedMotion, setAppearance, setDensity, setBrand],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme must be used inside <ThemeProvider> (AppProviders).');
  }
  return context;
}
