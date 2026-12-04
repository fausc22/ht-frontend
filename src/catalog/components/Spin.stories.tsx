import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Card, Spin } from 'antd';

const meta: Meta<typeof Spin> = {
  title: 'Componentes/Retroalimentación/Spin',
  component: Spin,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** operaciones puntuales en curso cuando no hay una estructura previa que justifique un `Skeleton`. Respeta `prefers-reduced-motion` mediante los tokens de movimiento del tema.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Spin>;

export const IndicadoresDeCarga: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card title="Indicador suelto">
        <div className="flex items-center gap-3">
          <Spin />
          <span className="text-body text-fg-secondary">Procesando solicitud de ejemplo…</span>
        </div>
      </Card>
      <Card title="Sobre contenedor">
        <Spin spinning description="Actualizando grilla…">
          <p className="m-0 rounded-control border border-line p-4 text-body text-fg-secondary">
            Contenido bloqueado mientras finaliza la operación.
          </p>
        </Spin>
      </Card>
    </div>
  ),
};
