import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from 'antd';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { ConfirmDialog } from './confirm-dialog';

function ConfirmDialogDemo({ tone }: { tone: 'default' | 'danger' }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [count, setCount] = useState(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        danger={tone === 'danger'}
        type={tone === 'default' ? 'primary' : 'default'}
        icon={tone === 'danger' ? <Trash2 size={16} aria-hidden="true" /> : undefined}
        onClick={() => setOpen(true)}
      >
        {tone === 'danger' ? 'Eliminar registro de ejemplo' : 'Confirmar acción de ejemplo'}
      </Button>
      <p className="m-0 text-caption text-fg-secondary" data-testid="confirm-count">
        Confirmaciones ejecutadas: {count}
      </p>
      <ConfirmDialog
        open={open}
        tone={tone}
        title={
          tone === 'danger' ? 'Eliminar registro de ejemplo' : 'Confirmar operación de ejemplo'
        }
        description={
          tone === 'danger'
            ? 'Esta acción es solo una demostración visual. No elimina ningún dato real.'
            : 'Confirmá si querés continuar con la operación de demostración.'
        }
        confirmLabel={tone === 'danger' ? 'Eliminar' : 'Confirmar'}
        confirming={confirming}
        onConfirm={async () => {
          setConfirming(true);
          setCount((c) => c + 1);
          await new Promise((resolve) => window.setTimeout(resolve, 250));
          setConfirming(false);
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    </div>
  );
}

const meta: Meta<typeof ConfirmDialog> = {
  title: 'Componentes empresariales/ConfirmDialog',
  component: ConfirmDialog,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Diálogo de confirmación controlado (`default` y `danger`). Bloquea confirmaciones duplicadas y cierre accidental mientras `confirming` está activo, y restaura el foco al disparador al cerrarse.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

export const DestructivoConBloqueoYRetornoDeFoco: Story = {
  render: () => <ConfirmDialogDemo tone="danger" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Eliminar registro de ejemplo' });

    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Eliminar registro de ejemplo' });
    await waitFor(() => expect(dialog).toBeVisible());

    const confirmButton = within(dialog).getByRole('button', { name: 'Eliminar' });
    await userEvent.click(confirmButton);
    // Immediate second click while confirming must be ignored.
    await userEvent.click(confirmButton);

    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Eliminar registro de ejemplo' }),
      ).not.toBeInTheDocument(),
    );
    await expect(canvas.getByTestId('confirm-count')).toHaveTextContent(
      'Confirmaciones ejecutadas: 1',
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Estandar: Story = {
  render: () => <ConfirmDialogDemo tone="default" />,
};
