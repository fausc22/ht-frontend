import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { theme } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/providers/app-providers';
import { useTheme } from '@/providers/theme-provider';
import { DEFAULT_PREFERENCES } from '@/theme/preferences';
import type { UiPreferences } from '@/theme/types';
import { installMatchMedia, resetVisualState } from './helpers/media';

/** Reads the theme state and the tokens Ant Design actually computed for it. */
function Probe() {
  const { preferences, resolvedAppearance, reducedMotion, brand, ...actions } = useTheme();
  const { token } = theme.useToken();

  return (
    <div>
      <output data-testid="state">
        {JSON.stringify({ ...preferences, resolvedAppearance, reducedMotion })}
      </output>
      <output data-testid="brand">{brand.displayName}</output>
      <output data-testid="primary">{token.colorPrimary}</output>
      <output data-testid="control-height">{token.controlHeight}</output>
      <output data-testid="motion">{String(token.motion)}</output>
      <button onClick={() => actions.setAppearance('dark')}>dark</button>
      <button onClick={() => actions.setAppearance('system')}>system</button>
      <button onClick={() => actions.setAppearance('light')}>light</button>
      <button onClick={() => actions.setDensity('compact')}>compact</button>
      <button onClick={() => actions.setBrand('mahonega')}>mahonega</button>
    </div>
  );
}

function renderProbe(initial?: {
  preferences?: Partial<UiPreferences>;
  resolved?: 'light' | 'dark';
  persist?: boolean;
}) {
  return render(
    <AppProviders
      initialPreferences={{ ...DEFAULT_PREFERENCES, ...initial?.preferences }}
      initialResolvedAppearance={initial?.resolved ?? 'light'}
      persist={initial?.persist}
    >
      <Probe />
    </AppProviders>,
  );
}

const state = () =>
  JSON.parse(screen.getByTestId('state').textContent ?? '{}') as Record<string, unknown>;
const html = () => document.documentElement.dataset;
const cookie = () => new URLSearchParams(document.cookie.replace(/^erp-ui=/, ''));

beforeEach(() => {
  resetVisualState();
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetVisualState();
});

describe('ThemeProvider', () => {
  it('starts from the defaults and reflects them in <html> without writing the cookie', () => {
    installMatchMedia();
    renderProbe();

    expect(state()).toMatchObject({ appearance: 'light', density: 'normal', brand: 'ht-semillas' });
    expect(html()).toMatchObject({ appearance: 'light', density: 'normal', brand: 'ht-semillas' });
    expect(document.cookie).toBe('');
  });

  it('feeds the tokens to Ant Design', () => {
    installMatchMedia();
    renderProbe();

    expect(screen.getByTestId('primary')).toHaveTextContent('#39764F');
    expect(screen.getByTestId('control-height')).toHaveTextContent('36');
  });

  it('switches to the dark theme, updates <html> and persists only the presentation', async () => {
    installMatchMedia();
    const user = userEvent.setup();
    renderProbe();

    await user.click(screen.getByRole('button', { name: 'dark' }));

    expect(html().appearance).toBe('dark');
    expect(screen.getByTestId('primary')).toHaveTextContent('#75B68B');
    await waitFor(() => expect(cookie().get('appearance')).toBe('dark'));
    expect([...cookie().keys()].sort()).toEqual(['appearance', 'brand', 'density', 'resolved']);
    expect(cookie().get('resolved')).toBe('dark');
  });

  it('applies the compact density to the controls', async () => {
    installMatchMedia();
    const user = userEvent.setup();
    renderProbe();

    await user.click(screen.getByRole('button', { name: 'compact' }));

    expect(html().density).toBe('compact');
    expect(screen.getByTestId('control-height')).toHaveTextContent('32');
    await waitFor(() => expect(cookie().get('density')).toBe('compact'));
  });

  it('switches the visual profile and its accent', async () => {
    installMatchMedia();
    const user = userEvent.setup();
    renderProbe();

    await user.click(screen.getByRole('button', { name: 'mahonega' }));

    expect(html().brand).toBe('mahonega');
    expect(screen.getByTestId('brand')).toHaveTextContent('Mahonega');
    expect(screen.getByTestId('primary')).toHaveTextContent('#87633F');
    await waitFor(() => expect(cookie().get('brand')).toBe('mahonega'));
  });

  it('honors the preferences the server read from the cookie', () => {
    installMatchMedia();
    renderProbe({
      preferences: { appearance: 'dark', density: 'compact', brand: 'mahonega' },
      resolved: 'dark',
    });

    expect(html()).toMatchObject({ appearance: 'dark', density: 'compact', brand: 'mahonega' });
    expect(screen.getByTestId('primary')).toHaveTextContent('#C7A57C');
    // What the server already had is not written back.
    expect(document.cookie).toBe('');
  });

  describe('system appearance', () => {
    it('follows the operating system when the preference is `system`', async () => {
      installMatchMedia({ dark: true });
      const user = userEvent.setup();
      renderProbe();

      await user.click(screen.getByRole('button', { name: 'system' }));

      expect(state()).toMatchObject({ appearance: 'system', resolvedAppearance: 'dark' });
      expect(html().appearance).toBe('dark');
      await waitFor(() => expect(cookie().get('resolved')).toBe('dark'));
    });

    it('reacts when the operating system changes while the page is open', async () => {
      const media = installMatchMedia({ dark: false });
      const user = userEvent.setup();
      renderProbe();
      await user.click(screen.getByRole('button', { name: 'system' }));
      expect(html().appearance).toBe('light');

      media.setDark(true);
      await waitFor(() => expect(html().appearance).toBe('dark'));
      await waitFor(() => expect(cookie().get('resolved')).toBe('dark'));

      media.setDark(false);
      await waitFor(() => expect(html().appearance).toBe('light'));
    });

    it('ignores the operating system when the preference is explicit', async () => {
      const media = installMatchMedia({ dark: true });
      const user = userEvent.setup();
      renderProbe();
      await user.click(screen.getByRole('button', { name: 'light' }));

      media.setDark(false);
      media.setDark(true);

      expect(html().appearance).toBe('light');
    });

    it('corrects the scheme after hydration when the server guessed it wrong', async () => {
      installMatchMedia({ dark: true });
      renderProbe({ preferences: { appearance: 'system' }, resolved: 'light' });

      await waitFor(() => expect(html().appearance).toBe('dark'));
    });
  });

  describe('reduced motion', () => {
    it('turns the motion tokens off when the user asks for it', () => {
      installMatchMedia({ reducedMotion: true });
      renderProbe();

      expect(state().reducedMotion).toBe(true);
      expect(screen.getByTestId('motion')).toHaveTextContent('false');
    });

    it('keeps the motion tokens on otherwise', () => {
      installMatchMedia({ reducedMotion: false });
      renderProbe();

      expect(screen.getByTestId('motion')).toHaveTextContent('true');
    });
  });

  it('survives an environment without matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined);

    expect(() => renderProbe()).not.toThrow();
    expect(state()).toMatchObject({ resolvedAppearance: 'light', reducedMotion: false });
  });

  it('fails loudly when useTheme is used outside the provider', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => render(<Probe />)).toThrow(/ThemeProvider/);

    error.mockRestore();
  });

  it('never writes the cookie when persist is false (Storybook mode)', async () => {
    installMatchMedia();
    const user = userEvent.setup();
    renderProbe({ persist: false });

    await user.click(screen.getByRole('button', { name: 'dark' }));
    await user.click(screen.getByRole('button', { name: 'compact' }));
    await user.click(screen.getByRole('button', { name: 'mahonega' }));

    expect(html()).toMatchObject({ appearance: 'dark', density: 'compact', brand: 'mahonega' });
    expect(screen.getByTestId('primary')).toHaveTextContent('#C7A57C');
    expect(document.cookie).toBe('');
  });
});
