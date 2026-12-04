import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Download, Pencil, Plus, Printer, Save, X } from 'lucide-react';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { ActionToolbar, type ToolbarAction } from './action-toolbar';

function ToolbarInteractiveDemo() {
  const [editing, setEditing] = useState(false);
  const [log, setLog] = useState('Modo lectura (ejemplo).');

  const actions: ToolbarAction[] = [
    {
      key: 'new',
      label: 'Nuevo',
      icon: <Plus size={16} aria-hidden="true" />,
      emphasis: 'primary',
      disabled: editing,
      onClick: () => {
        setEditing(true);
        setLog('Alta iniciada.');
      },
    },
    {
      key: 'edit',
      label: 'Editar',
      icon: <Pencil size={16} aria-hidden="true" />,
      disabled: editing,
      onClick: () => {
        setEditing(true);
        setLog('Edición activada.');
      },
    },
    {
      key: 'save',
      label: 'Guardar',
      icon: <Save size={16} aria-hidden="true" />,
      emphasis: 'primary',
      disabled: !editing,
      onClick: () => {
        setEditing(false);
        setLog('Cambios guardados (simulado).');
      },
    },
    {
      key: 'cancel',
      label: 'Cancelar',
      icon: <X size={16} aria-hidden="true" />,
      disabled: !editing,
      onClick: () => {
        setEditing(false);
        setLog('Edición cancelada.');
      },
    },
    {
      key: 'print',
      label: 'Imprimir',
      icon: <Printer size={16} aria-hidden="true" />,
      overflow: true,
      onClick: () => setLog('Vista de impresión (sin operación real).'),
    },
    {
      key: 'export',
      label: 'Exportar',
      icon: <Download size={16} aria-hidden="true" />,
      overflow: true,
      onClick: () => setLog('Exportación iniciada (sin operación real).'),
    },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
      <ActionToolbar actions={actions} />
      <p className="m-0 text-caption text-fg-secondary" aria-live="polite" data-testid="tb-log">
        {log}
      </p>
    </div>
  );
}

const meta: Meta<typeof ActionToolbar> = {
  title: 'Componentes empresariales/ActionToolbar',
  component: ActionToolbar,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Barra de acciones inspirada en aplicaciones administrativas de escritorio. Conserva como máximo una acción primaria visible, combina icono + texto y agrupa las acciones marcadas con `overflow` en un menú «Más acciones» por debajo de `md`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ActionToolbar>;

export const EscritorioInteractivo: Story = {
  render: () => <ToolbarInteractiveDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const edit = canvas.getByRole('button', { name: 'Editar' });
    const save = canvas.getByRole('button', { name: 'Guardar' });

    await expect(save).toBeDisabled();
    await userEvent.click(edit);
    await expect(save).toBeEnabled();
    await userEvent.click(save);
    await expect(canvas.getByTestId('tb-log')).toHaveTextContent('Cambios guardados (simulado).');
  },
};

export const MovilConMenuSecundario: Story = {
  globals: {
    viewport: { value: 'mobile', isRotated: false },
  },
  render: () => <ToolbarInteractiveDemo />,
};

export const EstadoCargando: Story = {
  render: () => (
    <ActionToolbar
      actions={[
        {
          key: 'save',
          label: 'Guardando',
          icon: <Save size={16} aria-hidden="true" />,
          emphasis: 'primary',
          loading: true,
        },
        { key: 'cancel', label: 'Cancelar', disabled: true },
      ]}
    />
  ),
};
