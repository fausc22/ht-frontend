import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Download, Pencil, Plus, Printer, Save, X } from 'lucide-react';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { ActionToolbar, type ToolbarAction } from '@/components/layouts/action-toolbar';

function ActionToolbarDemo() {
  const [editing, setEditing] = useState(false);
  const [lastAction, setLastAction] = useState('Sin acciones ejecutadas.');

  const actions: ToolbarAction[] = [
    {
      key: 'new',
      label: 'Nuevo',
      icon: <Plus size={16} aria-hidden="true" />,
      emphasis: editing ? 'default' : 'primary',
      disabled: editing,
      onClick: () => {
        setEditing(true);
        setLastAction('Alta iniciada (demostración).');
      },
    },
    {
      key: 'edit',
      label: 'Editar',
      icon: <Pencil size={16} aria-hidden="true" />,
      disabled: editing,
      onClick: () => {
        setEditing(true);
        setLastAction('Edición habilitada (demostración).');
      },
    },
    {
      key: 'save',
      label: 'Guardar',
      icon: <Save size={16} aria-hidden="true" />,
      emphasis: editing ? 'primary' : 'default',
      disabled: !editing,
      onClick: () => {
        setEditing(false);
        setLastAction('Cambios guardados (demostración).');
      },
    },
    {
      key: 'cancel',
      label: 'Cancelar',
      icon: <X size={16} aria-hidden="true" />,
      disabled: !editing,
      onClick: () => {
        setEditing(false);
        setLastAction('Edición cancelada (demostración).');
      },
    },
    {
      key: 'print',
      label: 'Imprimir',
      icon: <Printer size={16} aria-hidden="true" />,
      overflow: true,
      onClick: () => setLastAction('Vista previa de impresión (sin operación real).'),
    },
    {
      key: 'export',
      label: 'Exportar',
      icon: <Download size={16} aria-hidden="true" />,
      overflow: true,
      onClick: () => setLastAction('Exportación iniciada (sin operación real).'),
    },
  ];

  return (
    <div className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4">
      <div className="border-b border-line pb-3">
        <ActionToolbar actions={actions} />
      </div>

      <p className="m-0 text-body text-fg-secondary" aria-live="polite" data-testid="toolbar-log">
        {lastAction}
      </p>
    </div>
  );
}

const meta: Meta = {
  title: 'Patrones/Barra de acciones',
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Patrón de barra administrativa (`Nuevo`, `Editar`, `Guardar`, `Cancelar`, `Imprimir`, `Exportar`) compuesto sobre `ActionToolbar` reutilizable, con una sola acción primaria activa a la vez, menú «Más acciones» en móvil y estados mutuamente excluyentes entre lectura y edición. Sin operaciones reales.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const LecturaYEdicion: Story = {
  render: () => <ActionToolbarDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editBtn = canvas.getByRole('button', { name: 'Editar' });
    const saveBtn = canvas.getByRole('button', { name: 'Guardar' });

    await expect(saveBtn).toBeDisabled();
    await userEvent.click(editBtn);
    await expect(saveBtn).toBeEnabled();
    await expect(editBtn).toBeDisabled();

    await userEvent.click(saveBtn);
    await expect(canvas.getByTestId('toolbar-log')).toHaveTextContent(
      'Cambios guardados (demostración).',
    );
  },
};
