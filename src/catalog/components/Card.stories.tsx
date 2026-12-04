import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, Card } from 'antd';
import { Pencil } from 'lucide-react';

const meta: Meta<typeof Card> = {
  title: 'Componentes/Datos/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** agrupar bloques lógicos de formulario, métricas o grillas en una superficie delimitada por borde fino. El relleno interno se ajusta automáticamente según la densidad (`16 px` normal, `12 px` compacta).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Variantes: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <Card
        title="Ficha de ejemplo"
        extra={
          <Button size="small" icon={<Pencil size={14} aria-hidden="true" />}>
            Editar
          </Button>
        }
      >
        <p className="m-0 text-body text-fg-secondary">
          Superficie de contenido con borde fino y encabezado delimitado. Los datos mostrados son
          ficticios.
        </p>
      </Card>
      <Card title="Cargando sección" loading>
        Contenido en espera
      </Card>
    </div>
  ),
};
