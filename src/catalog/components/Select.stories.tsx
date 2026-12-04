import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Select } from 'antd';
import { useId, useState } from 'react';
import { expect, screen, userEvent, within } from 'storybook/test';

const OPTIONS = [
  { value: 'central', label: 'Depósito Central (ejemplo)' },
  { value: 'norte', label: 'Depósito Norte (ejemplo)' },
  { value: 'sur', label: 'Depósito Sur (ejemplo)' },
];

function SelectDemo() {
  const id = useId();
  const [selected, setSelected] = useState<string | undefined>(undefined);

  return (
    <div className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-dep`} className="font-medium text-fg">
          Depósito
        </label>
        <Select
          id={`${id}-dep`}
          value={selected}
          onChange={setSelected}
          placeholder="Seleccionar depósito"
          options={OPTIONS}
        />
        <span className="text-caption text-fg-secondary" data-testid="selected-depot">
          {selected ? `Seleccionado: ${selected}` : 'Sin selección'}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-multi`} className="font-medium text-fg">
          Filtros múltiples con búsqueda
        </label>
        <Select
          id={`${id}-multi`}
          mode="multiple"
          showSearch
          defaultValue={['central']}
          placeholder="Elegir opciones"
          options={OPTIONS}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-err`} className="font-medium text-fg">
            Con error
          </label>
          <Select id={`${id}-err`} status="error" placeholder="Requerido" options={OPTIONS} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-dis`} className="font-medium text-fg">
            Deshabilitado
          </label>
          <Select id={`${id}-dis`} disabled defaultValue="central" options={OPTIONS} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-empty`} className="font-medium text-fg">
          Sin opciones disponibles
        </label>
        <Select id={`${id}-empty`} placeholder="Sin resultados" options={[]} />
      </div>
    </div>
  );
}

const meta: Meta<typeof Select> = {
  title: 'Componentes/Formularios/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** listas cerradas o con búsqueda de catálogos pequeños/medianos. **Cuándo evitarlo:** entre 2 y 4 opciones siempre visibles (preferir `Radio`). Su menú desplegable se renderiza en portal y respeta el tema activo.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Select>;

export const SeleccionYOpciones: Story = {
  render: () => <SelectDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const combobox = canvas.getByRole('combobox', { name: 'Depósito' });
    await userEvent.click(combobox);
    const option = await screen.findByText('Depósito Norte (ejemplo)');
    await userEvent.click(option);
    await expect(canvas.getByTestId('selected-depot')).toHaveTextContent('Seleccionado: norte');
  },
};
