import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LoadingState } from './loading-state';

const meta: Meta<typeof LoadingState> = {
  title: 'Componentes empresariales/LoadingState',
  component: LoadingState,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Estado de carga accesible (`role="status"`) en variantes `skeleton` (para secciones con estructura conocida) o `spin` (para operaciones puntuales). Respeta `prefers-reduced-motion`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof LoadingState>;

export const Variantes: Story = {
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <LoadingState variant="skeleton" label="Cargando ficha de ejemplo" rows={3} />
      <LoadingState variant="spin" label="Procesando operación de ejemplo…" />
    </div>
  ),
};
