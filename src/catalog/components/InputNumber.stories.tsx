import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Alert, InputNumber } from 'antd';
import { useId } from 'react';

function InputNumberDemo() {
  const id = useId();
  return (
    <div className="flex max-w-md flex-col gap-4">
      <Alert
        type="info"
        showIcon
        title="Regla de importes"
        description="Los importes monetarios y BIGINT del backend viajan como cadenas y usarán un control específico en la fase 0.5.3. InputNumber queda para cantidades enteras o rangos simples."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-qty`} className="font-medium text-fg">
            Bultos (entero)
          </label>
          <InputNumber id={`${id}-qty`} min={1} max={999} defaultValue={12} className="w-full" />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-err`} className="font-medium text-fg">
            Cantidad con error
          </label>
          <InputNumber id={`${id}-err`} status="error" defaultValue={0} className="w-full" />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-dis`} className="font-medium text-fg">
            Deshabilitado
          </label>
          <InputNumber id={`${id}-dis`} disabled defaultValue={5} className="w-full" />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-ro`} className="font-medium text-fg">
            Solo lectura
          </label>
          <InputNumber id={`${id}-ro`} readOnly defaultValue={10} className="w-full" />
        </div>
      </div>
    </div>
  );
}

const meta: Meta<typeof InputNumber> = {
  title: 'Componentes/Formularios/InputNumber',
  component: InputNumber,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** cantidades enteras acotadas (por ejemplo, bultos o copias). **Cuándo evitarlo:** importes monetarios DECIMAL o identificadores BIGINT (nunca usar `Number` JS para dinero).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof InputNumber>;

export const Variantes: Story = {
  render: () => <InputNumberDemo />,
};
