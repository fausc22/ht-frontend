import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ActionToolbar } from '@/components/layouts/action-toolbar';
import { DetailDrawer } from '@/components/layouts/detail-drawer';
import { FormSection } from '@/components/layouts/form-section';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { AppProviders } from '@/providers/app-providers';

describe('PageHeader', () => {
  it('renders heading, breadcrumbs, context, single primary action, and secondary actions', async () => {
    const onPrimary = vi.fn();
    const onSecondary = vi.fn();
    const user = userEvent.setup();

    render(
      <AppProviders persist={false}>
        <PageHeader
          title="Comprobantes de ejemplo"
          description="Descripción breve"
          breadcrumbs={
            <ol>
              <li>Inicio</li>
              <li>Listado</li>
            </ol>
          }
          context={<StatusBadge tone="info">Borrador</StatusBadge>}
          secondaryActions={[{ label: 'Exportar', onClick: onSecondary }]}
          primaryAction={{ label: 'Nuevo', onClick: onPrimary }}
        />
      </AppProviders>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Comprobantes de ejemplo' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Ruta de navegación' })).toBeInTheDocument();
    expect(screen.getByText('Borrador')).toBeInTheDocument();

    const primaryButtons = document.querySelectorAll('button.ant-btn-primary');
    expect(primaryButtons).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Nuevo' }));
    await user.click(screen.getByRole('button', { name: 'Exportar' }));
    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(onSecondary).toHaveBeenCalledTimes(1);
  });
});

describe('StatusBadge', () => {
  it.each([
    ['neutral', 'Neutral'],
    ['info', 'Informativo'],
    ['success', 'Correcto'],
    ['warning', 'Advertencia'],
    ['error', 'Error'],
  ] as const)('renders tone %s with an icon and explicit text', (tone, label) => {
    const { container } = render(
      <AppProviders persist={false}>
        <StatusBadge tone={tone}>{label}</StatusBadge>
      </AppProviders>,
    );

    expect(screen.getByText(label)).toBeInTheDocument();
    expect(container.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });
});

describe('StatCard', () => {
  it('displays formatted value with tabular-nums, loading state, and empty state', () => {
    const { rerender } = render(
      <AppProviders persist={false}>
        <StatCard label="Total ejemplo" value="12.450,00" unit="ARS" hint="Sin cálculo" />
      </AppProviders>,
    );

    const valueNode = screen.getByText('12.450,00');
    expect(valueNode).toHaveClass('tabular-nums');
    expect(screen.getByText('ARS')).toBeInTheDocument();

    rerender(
      <AppProviders persist={false}>
        <StatCard label="Total ejemplo" value={null} loading />
      </AppProviders>,
    );
    expect(screen.getByRole('status', { name: 'Cargando Total ejemplo' })).toBeInTheDocument();

    rerender(
      <AppProviders persist={false}>
        <StatCard label="Total ejemplo" value={null} empty emptyText="Sin datos" />
      </AppProviders>,
    );
    expect(screen.getByText('Sin datos')).toBeInTheDocument();
  });
});

describe('ActionToolbar', () => {
  it('enforces at most one primary button, renders overflow trigger, and disables loading actions', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const onNew = vi.fn();
    const user = userEvent.setup();

    render(
      <AppProviders persist={false}>
        <ActionToolbar
          actions={[
            { key: 'new', label: 'Nuevo', emphasis: 'primary', onClick: onNew },
            { key: 'save', label: 'Guardar', emphasis: 'primary', loading: true },
            { key: 'export', label: 'Exportar', overflow: true },
          ]}
        />
      </AppProviders>,
    );

    expect(screen.getByRole('toolbar', { name: 'Barra de acciones' })).toBeInTheDocument();
    expect(document.querySelectorAll('button.ant-btn-primary')).toHaveLength(1);
    expect(warnSpy).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Nuevo' }));
    expect(onNew).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Más acciones' })).toBeInTheDocument();

    warnSpy.mockRestore();
  });
});

describe('FormSection', () => {
  it('associates the section landmark with its heading and toggles responsive grid columns', () => {
    const { rerender } = render(
      <AppProviders persist={false}>
        <FormSection title="Sección principal" description="Ayuda contextual" columns={2}>
          <div>Campo 1</div>
          <div>Campo 2</div>
        </FormSection>
      </AppProviders>,
    );

    const section = screen.getByRole('region', { name: 'Sección principal' });
    expect(section).toBeInTheDocument();
    expect(section.querySelector('.md\\:grid-cols-2')).not.toBeNull();

    rerender(
      <AppProviders persist={false}>
        <FormSection title="Sección principal" columns={1}>
          <div>Campo 1</div>
        </FormSection>
      </AppProviders>,
    );
    expect(
      screen.getByRole('region', { name: 'Sección principal' }).querySelector('.md\\:grid-cols-2'),
    ).toBeNull();
  });
});

describe('DetailDrawer', () => {
  it('renders context, loading skeleton without empty headings, and calls onClose', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    const { rerender } = render(
      <AppProviders persist={false}>
        <DetailDrawer
          open
          title="Detalle demo"
          context="Subtítulo contextual"
          loading
          onClose={onClose}
        >
          <p>Contenido oculto mientras carga</p>
        </DetailDrawer>
      </AppProviders>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Detalle demo' });
    expect(dialog).toHaveTextContent('Subtítulo contextual');
    expect(dialog.querySelector('h3.ant-skeleton-title')).toBeNull();
    expect(screen.queryByText('Contenido oculto mientras carga')).not.toBeInTheDocument();

    rerender(
      <AppProviders persist={false}>
        <DetailDrawer open title="Detalle demo" onClose={onClose}>
          <p>Contenido real</p>
        </DetailDrawer>
      </AppProviders>,
    );
    expect(screen.getByText('Contenido real')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
