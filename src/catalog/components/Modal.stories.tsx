import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, Modal } from 'antd';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

function ModalDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button danger icon={<Trash2 size={16} aria-hidden="true" />} onClick={() => setOpen(true)}>
        Abrir confirmación
      </Button>
      <Modal
        open={open}
        title="Eliminar registro de demostración"
        okText="Eliminar"
        cancelText="Cancelar"
        okButtonProps={{ danger: true }}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <p className="m-0">
          Esta ventana es solo una demostración visual. No existe ningún registro ni se elimina
          ningún dato.
        </p>
      </Modal>
    </>
  );
}

const meta: Meta<typeof Modal> = {
  title: 'Componentes/Retroalimentación/Modal',
  component: Modal,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** confirmaciones explícitas de acciones destructivas y tareas muy breves. **Cuándo evitarlo:** formularios largos o edición principal (usar página dedicada o `Drawer` de detalle). El portal hereda el tema activo y devuelve el foco al botón disparador al cerrarse.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Modal>;

export const ConfirmacionDestructiva: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => <ModalDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole('button', { name: 'Abrir confirmación' });

    await userEvent.click(opener);
    const dialog = await screen.findByRole('dialog', { name: 'Eliminar registro de demostración' });
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(within(dialog).getByRole('button', { name: 'Eliminar' })).toBeVisible();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Eliminar registro de demostración' }),
      ).not.toBeInTheDocument(),
    );
  },
};
