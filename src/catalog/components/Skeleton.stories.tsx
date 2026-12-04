import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Card, Skeleton } from 'antd';

const meta: Meta<typeof Skeleton> = {
  title: 'Componentes/Retroalimentación/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** carga inicial de bloques, fichas o formularios donde se conoce la estructura aproximada, evitando saltos de diseño.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

export const CargaDeBloque: Story = {
  render: () => (
    <Card title="Cargando detalle de ejemplo">
      <Skeleton active paragraph={{ rows: 3 }} />
    </Card>
  ),
};
