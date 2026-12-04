import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Checkbox } from 'antd';
import { useState } from 'react';

function CheckboxDemo() {
  const [checked, setChecked] = useState(true);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-6">
        <Checkbox checked={checked} onChange={(event) => setChecked(event.target.checked)}>
          Habilitado para facturación
        </Checkbox>
        <Checkbox>Sin marcar</Checkbox>
        <Checkbox indeterminate>Selección parcial</Checkbox>
        <Checkbox disabled>Deshabilitada</Checkbox>
        <Checkbox disabled defaultChecked>
          Marcada deshabilitada
        </Checkbox>
      </div>
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 text-caption font-medium text-fg-secondary">
          Grupo de opciones
        </legend>
        <Checkbox.Group
          defaultValue={['a']}
          options={[
            { label: 'Opción A', value: 'a' },
            { label: 'Opción B', value: 'b' },
            { label: 'Opción C (deshabilitada)', value: 'c', disabled: true },
          ]}
        />
      </fieldset>
    </div>
  );
}

const meta: Meta<typeof Checkbox> = {
  title: 'Componentes/Formularios/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** opciones independientes o selección múltiple en tablas y filtros. **Cuándo evitarlo:** activación instantánea de preferencias del sistema (preferir `Switch`).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const EstadosYGrupo: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => <CheckboxDemo />,
};
