import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Alert, Button, Modal } from 'antd';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

function DestructiveConfirmationDemo() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('Elemento ficticio disponible.');

  return (
    <div className="flex flex-col items-start gap-3">
      <Button danger icon={<Trash2 size={16} aria-hidden="true" />} onClick={() => setOpen(true)}>
        Eliminar elemento de ejemplo
      </Button>
      <Alert type="info" showIcon title={status} />
      <Modal
        open={open}
        title="Confirmar eliminación de ejemplo"
        okText="Confirmar eliminación"
        cancelText="Cancelar"
        okButtonProps={{ danger: true }}
        onOk={() => {
          setOpen(false);
          setStatus('Confirmación simulada: no se eliminó ningún dato real.');
        }}
        onCancel={() => {
          setOpen(false);
          setStatus('Acción cancelada.');
        }}
      >
        <p className="m-0">
          Indicá explícitamente qué efecto tendrá la acción y ofrecé una salida clara sin riesgo.
        </p>
      </Modal>
    </div>
  );
}

const meta: Meta = {
  title: 'Patrones/Confirmación destructiva',
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Toda acción destructiva exige un paso de confirmación con botón peligroso rotulado por la acción concreta (`Confirmar eliminación`, nunca un genérico «Sí») y retorno de foco al elemento disparador.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const FlujoDeConfirmacion: Story = {
  render: () => <DestructiveConfirmationDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Eliminar elemento de ejemplo' });

    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', {
      name: 'Confirmar eliminación de ejemplo',
    });
    await waitFor(() => expect(dialog).toBeVisible());

    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirmar eliminación' }));
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Confirmar eliminación de ejemplo' }),
      ).not.toBeInTheDocument(),
    );
    await expect(
      canvas.getByText('Confirmación simulada: no se eliminó ningún dato real.'),
    ).toBeVisible();
  },
};
