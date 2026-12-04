import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, Descriptions } from 'antd';
import { PanelRight } from 'lucide-react';
import { useState } from 'react';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { StatusBadge } from '../ui/status-badge';
import { DetailDrawer } from './detail-drawer';

function DetailDrawerDemo({ loading = false }: { loading?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Button icon={<PanelRight size={16} aria-hidden="true" />} onClick={() => setOpen(true)}>
        Ver detalle de ejemplo
      </Button>
      <DetailDrawer
        open={open}
        title="Ficha de ejemplo DEMO-001"
        context={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="success">Vigente</StatusBadge>
            <span>Actualizado el 04/12/2026</span>
          </div>
        }
        loading={loading}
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
            {
              key: 'desc',
              label: 'Descripción',
              children: 'Registro de ejemplo para consulta lateral',
            },
            { key: 'amount', label: 'Importe de muestra', children: '$ 14.500,00' },
          ]}
        />
      </DetailDrawer>
    </div>
  );
}

const meta: Meta<typeof DetailDrawer> = {
  title: 'Componentes empresariales/DetailDrawer',
  component: DetailDrawer,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Panel lateral de consulta sin llamadas HTTP internas. Ocupa el ancho completo en teléfonos (`< md`) y `min(480px, 100vw)` por defecto en escritorio, devolviendo el foco al botón disparador al cerrarse.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DetailDrawer>;

export const AperturaYCierre: Story = {
  render: () => <DetailDrawerDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Ver detalle de ejemplo' });

    await userEvent.click(trigger);
    const drawer = await screen.findByRole('dialog', { name: 'Ficha de ejemplo DEMO-001' });
    await waitFor(() => expect(drawer).toBeVisible());
    await expect(within(drawer).getByText('DEMO-001')).toBeVisible();

    const closeButtons = within(drawer).getAllByRole('button', { name: 'Cerrar' });
    const footerClose = closeButtons[closeButtons.length - 1];
    if (!footerClose) throw new Error('Expected close button in DetailDrawer footer');
    await userEvent.click(footerClose);

    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Ficha de ejemplo DEMO-001' }),
      ).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Estandar: Story = {
  render: () => <DetailDrawerDemo />,
};

export const Cargando: Story = {
  render: () => <DetailDrawerDemo loading />,
};

export const Movil: Story = {
  globals: {
    viewport: { value: 'mobile', isRotated: false },
  },
  render: () => <DetailDrawerDemo />,
};
