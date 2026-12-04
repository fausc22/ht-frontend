import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { LoadingState } from '@/components/feedback/loading-state';
import { AppProviders } from '@/providers/app-providers';

describe('EmptyState', () => {
  it('distinguishes initial empty state from filtered empty state', () => {
    const { rerender } = render(
      <AppProviders persist={false}>
        <EmptyState kind="empty" title="Sin registros" description="Aún no hay altas." />
      </AppProviders>,
    );

    expect(screen.getByText('Sin registros')).toBeInTheDocument();
    expect(screen.getByText('Aún no hay altas.')).toBeInTheDocument();

    rerender(
      <AppProviders persist={false}>
        <EmptyState kind="filtered" title="Sin coincidencias" description="Ajustá los filtros." />
      </AppProviders>,
    );
    expect(screen.getByText('Sin coincidencias')).toBeInTheDocument();
  });
});

describe('ErrorState', () => {
  it('displays safe text, optional requestId, and triggers retry', async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();

    render(
      <AppProviders persist={false}>
        <ErrorState
          message="No se pudo completar la consulta."
          requestId="req-12345"
          onRetry={onRetry}
        />
      </AppProviders>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo completar la consulta.');
    expect(screen.getByText('req-12345')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('LoadingState', () => {
  it('renders accessible skeleton (without empty heading) and spin variants', () => {
    const { container, rerender } = render(
      <AppProviders persist={false}>
        <LoadingState variant="skeleton" label="Cargando datos" />
      </AppProviders>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Cargando datos');
    expect(container.querySelector('h3.ant-skeleton-title')).toBeNull();

    rerender(
      <AppProviders persist={false}>
        <LoadingState variant="spin" label="Procesando cambios" />
      </AppProviders>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Procesando cambios');
  });
});

describe('ConfirmDialog', () => {
  it('prevents duplicate submissions for async onConfirm and does not auto-close', async () => {
    let resolveConfirm!: () => void;
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveConfirm = resolve;
        }),
    );
    const onCancel = vi.fn();
    const user = userEvent.setup();

    render(
      <AppProviders persist={false}>
        <ConfirmDialog
          open
          tone="danger"
          title="Anular comprobante de prueba"
          description="Confirmación controlada."
          confirmLabel="Confirmar anulación"
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      </AppProviders>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Anular comprobante de prueba' });
    const confirmBtn = screen.getByRole('button', { name: 'Confirmar anulación' });
    expect(confirmBtn).toHaveClass('ant-btn-dangerous');

    await user.click(confirmBtn);
    await user.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalledTimes(1);

    // Cancel and close are blocked while confirming.
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    await user.keyboard('{Escape}');
    expect(onCancel).not.toHaveBeenCalled();

    // Resolving does not force-close the controlled modal.
    resolveConfirm();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancelar' })).toBeEnabled());
    expect(dialog).toBeInTheDocument();
  });

  it('blocks cancel while external `confirming` prop is true', async () => {
    const onCancel = vi.fn();
    const user = userEvent.setup();

    render(
      <AppProviders persist={false}>
        <ConfirmDialog
          open
          title="Confirmar envío"
          description="Detalle."
          confirmLabel="Enviar"
          confirming
          onConfirm={() => undefined}
          onCancel={onCancel}
        />
      </AppProviders>,
    );

    await screen.findByRole('dialog', { name: 'Confirmar envío' });
    expect(screen.getByRole('button', { name: /Enviar/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    await user.keyboard('{Escape}');
    expect(onCancel).not.toHaveBeenCalled();
  });
});
