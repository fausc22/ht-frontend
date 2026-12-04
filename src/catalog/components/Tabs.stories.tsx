import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Tabs } from 'antd';

const meta: Meta<typeof Tabs> = {
  title: 'Componentes/Datos/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** dividir secciones de una misma ficha de detalle sin cambiar de ruta. **Cuándo evitarlo:** navegación principal entre módulos.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Tabs>;

export const PestanasDeDetalle: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => (
    <Tabs
      defaultActiveKey="general"
      items={[
        {
          key: 'general',
          label: 'Datos generales',
          children: (
            <p className="m-0 text-body text-fg-secondary">
              Contenido de la solapa principal (valores ficticios).
            </p>
          ),
        },
        {
          key: 'history',
          label: 'Movimientos',
          children: (
            <p className="m-0 text-body text-fg-secondary">Historial de movimientos de ejemplo.</p>
          ),
        },
        {
          key: 'audit',
          label: 'Auditoría (deshabilitada)',
          disabled: true,
          children: null,
        },
      ]}
    />
  ),
};
