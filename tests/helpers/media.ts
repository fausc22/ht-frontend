import { vi } from 'vitest';

/**
 * jsdom has no `matchMedia`. This installs a controllable one so tests can emulate the
 * operating-system color scheme and `prefers-reduced-motion`, including live changes.
 */
interface MediaState {
  dark: boolean;
  reducedMotion: boolean;
}

export function installMatchMedia(initial: Partial<MediaState> = {}) {
  const state: MediaState = { dark: false, reducedMotion: false, ...initial };
  const listeners = new Map<string, Set<() => void>>();

  const matches = (query: string) => {
    if (query.includes('prefers-color-scheme: dark')) return state.dark;
    if (query.includes('prefers-reduced-motion: reduce')) return state.reducedMotion;
    return false;
  };

  vi.stubGlobal(
    'matchMedia',
    (query: string): MediaQueryList =>
      ({
        media: query,
        get matches() {
          return matches(query);
        },
        addEventListener: (_type: string, listener: () => void) => {
          const set = listeners.get(query) ?? new Set();
          set.add(listener);
          listeners.set(query, set);
        },
        removeEventListener: (_type: string, listener: () => void) => {
          listeners.get(query)?.delete(listener);
        },
      }) as unknown as MediaQueryList,
  );

  const notify = (fragment: string) => {
    for (const [query, set] of listeners) {
      if (query.includes(fragment)) set.forEach((listener) => listener());
    }
  };

  return {
    setDark(value: boolean) {
      state.dark = value;
      notify('prefers-color-scheme');
    },
    setReducedMotion(value: boolean) {
      state.reducedMotion = value;
      notify('prefers-reduced-motion');
    },
  };
}

/** Clears what the visual preferences leave in the document between tests. */
export function resetVisualState() {
  document.cookie = 'erp-ui=; Max-Age=0; Path=/';
  for (const key of ['appearance', 'density', 'brand']) {
    delete document.documentElement.dataset[key];
  }
}
