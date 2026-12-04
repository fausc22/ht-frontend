import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Tag } from 'antd';
import { Ban, CircleCheck, Clock, Info } from 'lucide-react';

const meta: Meta<typeof Tag> = {
  title: 'Componentes/Datos/Tag',
  component: Tag,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** estados operativos en grillas, encabezados de detalle o resumen. **Convención ERP:** nunca comunicar un estado solo mediante el color; acompañar siempre con icono Lucide (`aria-hidden="true"`) y etiqueta textual clara.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Tag>;

export const EstadosSemanticos: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Etiquetas de estado">
      <Tag color="success" icon={<CircleCheck size={14} aria-hidden="true" />}>
        Activo
      </Tag>
      <Tag color="warning" icon={<Clock size={14} aria-hidden="true" />}>
        Pendiente
      </Tag>
      <Tag color="error" icon={<Ban size={14} aria-hidden="true" />}>
        Bloqueado
      </Tag>
      <Tag color="processing" icon={<Info size={14} aria-hidden="true" />}>
        En revisión
      </Tag>
      <Tag>Sin estado</Tag>
    </div>
  ),
};
