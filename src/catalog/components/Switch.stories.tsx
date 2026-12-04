import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Switch } from 'antd';
import { useId, useState } from 'react';

function SwitchDemo() {
  const id = useId();
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Switch id={`${id}-active`} checked={enabled} onChange={setEnabled} />
        <label htmlFor={`${id}-active`} className="cursor-pointer text-body text-fg">
          {enabled ? 'Regla activa' : 'Regla inactiva'}
        </label>
      </div>
      <div className="flex items-center gap-3">
        <Switch id={`${id}-loading`} loading defaultChecked />
        <label htmlFor={`${id}-loading`} className="text-body text-fg-secondary">
          Guardando estado
        </label>
      </div>
      <div className="flex items-center gap-3">
        <Switch id={`${id}-disabled`} disabled />
        <label htmlFor={`${id}-disabled`} className="text-body text-fg-muted">
          Bloqueado por estado
        </label>
      </div>
    </div>
  );
}

const meta: Meta<typeof Switch> = {
  title: 'Componentes/Formularios/Switch',
  component: Switch,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** activar o desactivar una configuración con efecto inmediato. **Cuándo evitarlo:** dentro de un formulario que espera confirmación con «Guardar» (preferir `Checkbox`). Siempre lleva etiqueta asociada.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Switch>;

export const EstadosConEtiqueta: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => <SwitchDemo />,
};
