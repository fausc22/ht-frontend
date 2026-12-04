import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { StatusBadge } from './status-badge';

const meta: Meta<typeof StatusBadge> = {
  title: 'Componentes empresariales/StatusBadge',
  component: StatusBadge,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Etiqueta semántica transversal (`neutral`, `info`, `success`, `warning`, `error`). Siempre combina icono y texto explícito provisto por el consumidor; no codifica estados comerciales.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof StatusBadge>;

export const TonosSemanticos: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Tonos semánticos disponibles">
      <StatusBadge tone="neutral">Estado neutral</StatusBadge>
      <StatusBadge tone="info">Estado informativo</StatusBadge>
      <StatusBadge tone="success">Estado correcto</StatusBadge>
      <StatusBadge tone="warning">Estado con alerta</StatusBadge>
      <StatusBadge tone="error">Estado con error</StatusBadge>
    </div>
  ),
};
