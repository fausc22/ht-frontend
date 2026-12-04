import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Input } from 'antd';
import { CircleAlert, Search } from 'lucide-react';
import { useId, useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

function InputStatesDemo() {
  const id = useId();
  const [text, setText] = useState('');
  const hasError = text.trim().length === 0;

  return (
    <div className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-required`} className="font-medium text-fg">
          Descripción (obligatoria)
        </label>
        <Input
          id={`${id}-required`}
          placeholder="Ingresá una descripción"
          value={text}
          onChange={(event) => setText(event.target.value)}
          status={hasError ? 'error' : undefined}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-err` : undefined}
        />
        {hasError ? (
          <span id={`${id}-err`} className="text-caption text-error" role="alert">
            <CircleAlert size={14} aria-hidden="true" className="mr-1 inline align-text-bottom" />
            La descripción es obligatoria.
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-search`} className="font-medium text-fg">
          Búsqueda
        </label>
        <Input
          id={`${id}-search`}
          allowClear
          placeholder="Código o razón social de ejemplo"
          prefix={<Search size={14} aria-hidden="true" className="text-fg-muted" />}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-warning`} className="font-medium text-fg">
          Observación con advertencia
        </label>
        <Input id={`${id}-warning`} defaultValue="Revisar dato ingresado" status="warning" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-disabled`} className="font-medium text-fg">
            Deshabilitado
          </label>
          <Input id={`${id}-disabled`} value="No editable" disabled />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-readonly`} className="font-medium text-fg">
            Solo lectura
          </label>
          <Input id={`${id}-readonly`} value="Solo lectura" readOnly />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-notes`} className="font-medium text-fg">
          Observaciones multilínea
        </label>
        <Input.TextArea id={`${id}-notes`} rows={2} placeholder="Notas internas de ejemplo" />
      </div>
    </div>
  );
}

function RequiredInputDemo() {
  const id = useId();
  const [value, setValue] = useState('');
  const hasError = value.trim().length === 0;
  return (
    <div className="flex max-w-md flex-col gap-1">
      <label htmlFor={id} className="font-medium text-fg">
        Descripción (obligatoria)
      </label>
      <Input
        id={id}
        placeholder="Ingresá una descripción"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        status={hasError ? 'error' : undefined}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${id}-err` : undefined}
      />
      {hasError ? (
        <span id={`${id}-err`} className="text-caption text-error" role="alert">
          <CircleAlert size={14} aria-hidden="true" className="mr-1 inline align-text-bottom" />
          La descripción es obligatoria.
        </span>
      ) : null}
    </div>
  );
}

const meta: Meta<typeof Input> = {
  title: 'Componentes/Formularios/Input',
  component: Input,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** captura de texto corto, búsquedas y observaciones (`Input.TextArea`). **Convención ERP:** etiqueta visible encima del campo; errores en texto junto al control con `role="alert"` e icono; obligatorio indicado en texto, no solo por color.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Input>;

export const EstadosDeCampo: Story = {
  render: () => <InputStatesDemo />,
};

export const EscrituraYValidacion: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => <RequiredInputDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Descripción (obligatoria)');
    await expect(canvas.getByRole('alert')).toBeVisible();
    await userEvent.type(input, 'Semilla ejemplo');
    await expect(input).toHaveValue('Semilla ejemplo');
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
  },
};
