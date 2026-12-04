import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from 'antd';
import { Plus, RotateCcw } from 'lucide-react';
import { EmptyState } from './empty-state';

const meta: Meta<typeof EmptyState> = {
  title: 'Componentes empresariales/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Estado vacío explícito que distingue ausencia inicial de registros (`empty`) frente a cero coincidencias por filtros aplicados (`filtered`).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const SinRegistrosIniciales: Story = {
  args: {
    kind: 'empty',
    title: 'Todavía no hay registros cargados',
    description: 'Creá el primer registro de ejemplo para comenzar a operar en esta sección.',
    action: (
      <Button type="primary" icon={<Plus size={16} aria-hidden="true" />}>
        Nuevo registro
      </Button>
    ),
  },
};

export const SinResultadosPorFiltros: Story = {
  args: {
    kind: 'filtered',
    title: 'No encontramos coincidencias',
    description:
      'Probá limpiar o ajustar los filtros aplicados para ver los registros disponibles.',
    action: <Button icon={<RotateCcw size={16} aria-hidden="true" />}>Limpiar filtros</Button>,
  },
};
