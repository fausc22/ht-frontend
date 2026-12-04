import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, Empty } from 'antd';
import { Plus } from 'lucide-react';

const meta: Meta<typeof Empty> = {
  title: 'Componentes/Datos/Empty',
  component: Empty,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** estado vacío explícito en grillas, selectores o paneles cuando una consulta responde 200 sin resultados. Siempre con mensaje en español claro.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Empty>;

export const PredeterminadoYConAccion: Story = {
  render: () => (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-card border border-line bg-surface p-6">
        <Empty />
      </div>
      <div className="rounded-card border border-line bg-surface p-6">
        <Empty description="No hay registros que coincidan con el filtro">
          <Button type="primary" icon={<Plus size={16} aria-hidden="true" />}>
            Crear registro
          </Button>
        </Empty>
      </div>
    </div>
  ),
};
