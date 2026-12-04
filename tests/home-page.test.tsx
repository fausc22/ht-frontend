import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/page';
import { AppProviders } from '@/providers/app-providers';
import { jsonResponse, stubFetch } from './helpers/http';

beforeEach(() => {
  stubFetch(() => jsonResponse({ status: 'ok' }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderHome() {
  return render(
    <AppProviders>
      <HomePage />
    </AppProviders>,
  );
}

describe('home page', () => {
  it('identifies the project and the development stage', () => {
    renderHome();

    expect(
      screen.getByRole('heading', { level: 1, name: 'ERP HT Semillas / Mahonega' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/fase 0\.5\.1/i)).toBeInTheDocument();
  });

  it('exposes a skip link to the main content', () => {
    renderHome();

    const link = screen.getByRole('link', { name: /saltar al contenido/i });
    expect(link).toHaveAttribute('href', '#contenido');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenido');
  });

  it('offers the three visual preferences as accessible groups', () => {
    renderHome();

    for (const [group, options] of [
      ['Tema', ['Claro', 'Oscuro', 'Sistema']],
      ['Densidad', ['Normal', 'Compacta']],
      ['Perfil visual', ['HT Semillas', 'Mahonega']],
    ] as const) {
      const fieldset = screen.getByRole('group', { name: group });
      for (const option of options) {
        expect(within(fieldset).getByRole('radio', { name: option })).toBeInTheDocument();
      }
    }
  });

  it('shows the component catalog with fictitious data and says so', () => {
    renderHome();

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getAllByText(/ficticios/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /abrir confirmación/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /abrir detalle/i })).toBeInTheDocument();
  });

  it('states that the preferences are visual only', () => {
    renderHome();

    expect(screen.getByText(/solo cambia el aspecto/i)).toBeInTheDocument();
  });

  it('includes the backend connection check and its limits', async () => {
    renderHome();

    expect(await screen.findByText('Backend disponible')).toBeInTheDocument();
    expect(screen.getByText(/no garantiza la disponibilidad de MySQL/i)).toBeInTheDocument();
  });

  it('does not show real business data, an active company or navigation chrome', () => {
    renderHome();

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /logo/i })).not.toBeInTheDocument();
    expect(
      screen.queryByText(/\$|\bARS\b|\bUSD\b|ventas|stock|cerrar sesión/i),
    ).not.toBeInTheDocument();
  });
});
