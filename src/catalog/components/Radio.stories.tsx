import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Radio } from 'antd';
import { useState } from 'react';

function RadioDemo() {
  const [mode, setMode] = useState('a');
  const [segment, setSegment] = useState('normal');

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 text-caption font-medium text-fg-secondary">
          Opciones mutuamente excluyentes
        </legend>
        <Radio.Group value={mode} onChange={(event) => setMode(event.target.value as string)}>
          <div className="flex flex-wrap gap-4">
            <Radio value="a">Contado</Radio>
            <Radio value="b">Cuenta corriente</Radio>
            <Radio value="c" disabled>
              No disponible
            </Radio>
          </div>
        </Radio.Group>
      </fieldset>

      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 text-caption font-medium text-fg-secondary">
          Selector segmentado (estilo botón sólido)
        </legend>
        <Radio.Group
          optionType="button"
          buttonStyle="solid"
          value={segment}
          onChange={(event) => setSegment(event.target.value as string)}
          options={[
            { value: 'normal', label: 'Normal' },
            { value: 'compact', label: 'Compacta' },
          ]}
        />
      </fieldset>
    </div>
  );
}

const meta: Meta<typeof Radio> = {
  title: 'Componentes/Formularios/Radio',
  component: Radio,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** selección única entre 2 y 4 opciones visibles a la vez. **Accesibilidad:** envolver el grupo en `<fieldset><legend>` para lectores de pantalla; navegable con teclas de flecha.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Radio>;

export const OpcionesYSegmentado: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => <RadioDemo />,
};
