import { describe, expect, it } from 'vitest';
import {
  buildPreferencesCookie,
  DEFAULT_PREFERENCES,
  parseStoredPreferences,
  PREFERENCES_COOKIE,
  resolveAppearance,
  serializePreferences,
} from '@/theme/preferences';

describe('parseStoredPreferences', () => {
  it('returns the defaults when there is no cookie', () => {
    for (const raw of [undefined, null, '']) {
      expect(parseStoredPreferences(raw)).toEqual({
        preferences: DEFAULT_PREFERENCES,
        resolved: 'light',
      });
    }
  });

  it('reads a valid cookie', () => {
    expect(
      parseStoredPreferences('appearance=dark&density=compact&brand=mahonega&resolved=dark'),
    ).toEqual({
      preferences: { appearance: 'dark', density: 'compact', brand: 'mahonega' },
      resolved: 'dark',
    });
  });

  it('falls back field by field when a value is invalid, keeping the valid ones', () => {
    const stored = parseStoredPreferences(
      'appearance=neon&density=compact&brand=<script>&resolved=blue',
    );

    expect(stored.preferences).toEqual({
      appearance: DEFAULT_PREFERENCES.appearance,
      density: 'compact',
      brand: DEFAULT_PREFERENCES.brand,
    });
    expect(stored.resolved).toBe('light');
  });

  it.each(['%%%', '{"appearance":"dark"}', 'appearance', '====', 'appearance=dark=compact', ';;;'])(
    'never throws on malformed input %j',
    (raw) => {
      const stored = parseStoredPreferences(raw);

      expect(['light', 'dark', 'system']).toContain(stored.preferences.appearance);
      expect(['normal', 'compact']).toContain(stored.preferences.density);
      expect(['ht-semillas', 'mahonega']).toContain(stored.preferences.brand);
    },
  );

  it('ignores unknown keys and does not copy them anywhere', () => {
    const stored = parseStoredPreferences('appearance=dark&token=secret&companyId=7');

    expect(Object.keys(stored.preferences).sort()).toEqual(['appearance', 'brand', 'density']);
    expect(JSON.stringify(stored)).not.toContain('secret');
  });
});

describe('serializePreferences', () => {
  it('round-trips every combination', () => {
    for (const appearance of ['light', 'dark', 'system'] as const) {
      for (const density of ['normal', 'compact'] as const) {
        for (const brand of ['ht-semillas', 'mahonega'] as const) {
          const stored = { preferences: { appearance, density, brand }, resolved: 'dark' as const };

          expect(parseStoredPreferences(serializePreferences(stored))).toEqual(stored);
        }
      }
    }
  });
});

describe('buildPreferencesCookie', () => {
  const stored = { preferences: DEFAULT_PREFERENCES, resolved: 'light' as const };

  it('is a first-party, site-scoped cookie that expires', () => {
    const cookie = buildPreferencesCookie(stored, false);

    expect(cookie.startsWith(`${PREFERENCES_COOKIE}=`)).toBe(true);
    expect(cookie).toContain('Path=/');
    expect(cookie).toContain('SameSite=Lax');
    expect(cookie).toMatch(/Max-Age=\d+/);
    expect(cookie).not.toContain('Secure');
  });

  it('adds Secure over HTTPS', () => {
    expect(buildPreferencesCookie(stored, true)).toContain('Secure');
  });

  it('only carries presentation: no session, token or company', () => {
    const value = buildPreferencesCookie(stored, false).split(';')[0] ?? '';
    const keys = [...new URLSearchParams(value.slice(PREFERENCES_COOKIE.length + 1)).keys()];

    expect(keys.sort()).toEqual(['appearance', 'brand', 'density', 'resolved']);
  });
});

describe('resolveAppearance', () => {
  it('follows the system only for `system`', () => {
    expect(resolveAppearance('system', 'dark')).toBe('dark');
    expect(resolveAppearance('system', 'light')).toBe('light');
    expect(resolveAppearance('light', 'dark')).toBe('light');
    expect(resolveAppearance('dark', 'light')).toBe('dark');
  });
});
