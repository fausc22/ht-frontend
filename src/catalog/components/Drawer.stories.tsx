import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, Descriptions, Drawer } from 'antd';
import { PanelRight } from 'lucide-react';
import { useState } from 'react';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

function DrawerDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button icon={<PanelRight size={16} aria-hidden="true" />} onClick={() => setOpen(true)}>
        Abrir detalle
      </Button>
      <Drawer
        open={open}
        title="Detalle del registro (demostración)"
        size="min(480px, 100vw)"
        onClose={() => setOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpen(false)}>Cerrar</Button>
          </div>
        }
      >
        <Descriptions
          column={1}
          size="small"
          items={[
            { key: 'code', label: 'Código', children: 'DEMO-001' },
            { key: 'description', label: 'Descripción', children: 'Registro de ejemplo uno' },
            { key: 'status', label: 'Estado', children: 'Activo' },
          ]}
        />
      </Drawer>
    </>
  );
}

const meta: Meta<typeof Drawer> = {
  title: 'Componentes/Retroalimentación/Drawer',
  component: Drawer,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** inspeccionar el detalle de un registro sin perder el contexto ni los filtros de la grilla. **Responsive:** usar `size="min(480px, 100vw)"` para que en escritorio sea lateral y en teléfonos ocupe el ancho disponible sin desbordar.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Drawer>;

export const DetalleLateral: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => <DrawerDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Abrir detalle' }));

    const drawer = await screen.findByRole('dialog', {
      name: 'Detalle del registro (demostración)',
    });
    await expect(within(drawer).getByText('DEMO-001')).toBeVisible();

    const closeButtons = within(drawer).getAllByRole('button', { name: 'Cerrar' });
    const footerClose = closeButtons[closeButtons.length - 1];
    if (!footerClose) throw new Error('Expected drawer footer close button');
    await userEvent.click(footerClose);

    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Detalle del registro (demostración)' }),
      ).not.toBeInTheDocument(),
    );
  },
};
