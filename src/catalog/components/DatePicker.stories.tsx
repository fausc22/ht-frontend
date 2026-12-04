import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DatePicker } from 'antd';
import { useId } from 'react';

function DatePickerDemo() {
  const id = useId();
  return (
    <div className="grid max-w-lg gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-single`} className="font-medium text-fg">
          Fecha (DD/MM/AAAA)
        </label>
        <DatePicker
          id={`${id}-single`}
          format="DD/MM/YYYY"
          placeholder="dd/mm/aaaa"
          className="w-full"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-error`} className="font-medium text-fg">
          Fecha con error
        </label>
        <DatePicker
          id={`${id}-error`}
          status="error"
          format="DD/MM/YYYY"
          placeholder="dd/mm/aaaa"
          className="w-full"
        />
      </div>
      <div className="flex flex-col gap-1 sm:col-span-2">
        <label htmlFor={`${id}-range`} className="font-medium text-fg">
          Rango de fechas
        </label>
        <DatePicker.RangePicker id={`${id}-range`} format="DD/MM/YYYY" className="w-full" />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-disabled`} className="font-medium text-fg">
          Deshabilitado
        </label>
        <DatePicker
          id={`${id}-disabled`}
          disabled
          format="DD/MM/YYYY"
          placeholder="dd/mm/aaaa"
          className="w-full"
        />
      </div>
    </div>
  );
}

const meta: Meta<typeof DatePicker> = {
  title: 'Componentes/Formularios/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** selección de fechas y períodos usando `DD/MM/YYYY` y locale `es`. El calendario emergente se monta en portal y respeta el tema activo.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DatePicker>;

export const FechasEsAr: Story = {
  render: () => <DatePickerDemo />,
};
