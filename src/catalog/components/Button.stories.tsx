import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from 'antd';
import { Download, Pencil, Plus, Printer, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta: Meta<typeof Button> = {
  title: 'Componentes/Acciones/Button',
  component: Button,
  tags: ['autodocs'],
  args: {
    children: 'Guardar borrador',
    type: 'primary',
    size: 'middle',
    danger: false,
    disabled: false,
    loading: false,
    onClick: fn(),
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['primary', 'default', 'dashed', 'text', 'link'],
    },
    size: {
      control: 'select',
      options: ['small', 'middle', 'large'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** acciones principales, secundarias y destructivas en formularios, barras de trabajo y modales. **Cuándo evitarlo:** navegación pura entre rutas (usar enlace). **Convención ERP:** una sola acción primaria por vista; los botones principales llevan etiqueta verbal visible e icono Lucide de apoyo.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Interactivo: Story = {
  parameters: { a11y: { test: 'error' } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Guardar borrador' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const AccionesHabituales: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button type="primary" icon={<Plus size={16} aria-hidden="true" />}>
        Nuevo
      </Button>
      <Button icon={<Pencil size={16} aria-hidden="true" />}>Editar</Button>
      <Button icon={<Save size={16} aria-hidden="true" />}>Guardar</Button>
      <Button>Cancelar</Button>
      <Button icon={<Printer size={16} aria-hidden="true" />}>Imprimir</Button>
      <Button icon={<Download size={16} aria-hidden="true" />}>Exportar</Button>
      <Button danger icon={<Trash2 size={16} aria-hidden="true" />}>
        Eliminar
      </Button>
    </div>
  ),
};

function LoadingDemo() {
  const [saving, setSaving] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="primary" size="small">
        Pequeño
      </Button>
      <Button type="primary">Normal</Button>
      <Button type="primary" size="large">
        Grande
      </Button>
      <Button type="link">Enlace</Button>
      <Button type="text">Texto</Button>
      <Button type="primary" disabled>
        Deshabilitado
      </Button>
      <Button disabled>Secundario deshabilitado</Button>
      <Button type="primary" loading={saving} onClick={() => setSaving((current) => !current)}>
        {saving ? 'Guardando…' : 'Alternar carga'}
      </Button>
    </div>
  );
}

export const VariantesYEstados: Story = {
  render: () => <LoadingDemo />,
};
