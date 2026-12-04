import { zodResolver } from '@hookform/resolvers/zod';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Alert, Button, Input, InputNumber } from 'antd';
import { CircleAlert, Save } from 'lucide-react';
import { useId, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { z } from 'zod';

const demoSchema = z.object({
  code: z.string().trim().min(3, 'El código debe tener al menos 3 caracteres.'),
  description: z.string().trim().min(1, 'Ingresá una descripción.'),
  quantity: z
    .number({ message: 'Indicá una cantidad mayor a cero.' })
    .min(1, 'Indicá una cantidad mayor a cero.'),
});

type DemoFormValues = z.infer<typeof demoSchema>;

function FormValidationDemo() {
  const baseId = useId();
  const [submitted, setSubmitted] = useState<string | null>(null);
  const { control, handleSubmit, reset } = useForm<DemoFormValues>({
    resolver: zodResolver(demoSchema),
    defaultValues: { code: '', description: '', quantity: 0 },
  });

  return (
    <div className="max-w-lg rounded-card border border-line bg-surface p-4">
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(
          (values) => {
            setSubmitted(`Formulario válido: ${values.code} (${values.quantity}).`);
          },
          () => {
            setSubmitted(null);
          },
        )}
      >
        <Controller
          name="code"
          control={control}
          render={({ field, fieldState }) => {
            const inputId = `${baseId}-code`;
            const errId = `${baseId}-code-error`;
            return (
              <div className="flex flex-col gap-1">
                <label htmlFor={inputId} className="font-medium text-fg">
                  Código (obligatorio)
                </label>
                <Input
                  {...field}
                  id={inputId}
                  placeholder="Ej. DEMO-01"
                  status={fieldState.error ? 'error' : undefined}
                  aria-invalid={Boolean(fieldState.error)}
                  aria-describedby={fieldState.error ? errId : undefined}
                />
                {fieldState.error ? (
                  <p id={errId} className="m-0 text-caption text-error" role="alert">
                    <CircleAlert
                      size={14}
                      aria-hidden="true"
                      className="mr-1 inline align-text-bottom"
                    />
                    {fieldState.error.message}
                  </p>
                ) : null}
              </div>
            );
          }}
        />

        <Controller
          name="description"
          control={control}
          render={({ field, fieldState }) => {
            const inputId = `${baseId}-description`;
            const errId = `${baseId}-description-error`;
            return (
              <div className="flex flex-col gap-1">
                <label htmlFor={inputId} className="font-medium text-fg">
                  Descripción (obligatoria)
                </label>
                <Input
                  {...field}
                  id={inputId}
                  placeholder="Descripción breve de ejemplo"
                  status={fieldState.error ? 'error' : undefined}
                  aria-invalid={Boolean(fieldState.error)}
                  aria-describedby={fieldState.error ? errId : undefined}
                />
                {fieldState.error ? (
                  <p id={errId} className="m-0 text-caption text-error" role="alert">
                    <CircleAlert
                      size={14}
                      aria-hidden="true"
                      className="mr-1 inline align-text-bottom"
                    />
                    {fieldState.error.message}
                  </p>
                ) : null}
              </div>
            );
          }}
        />

        <Controller
          name="quantity"
          control={control}
          render={({ field, fieldState }) => {
            const inputId = `${baseId}-quantity`;
            const errId = `${baseId}-quantity-error`;
            return (
              <div className="flex flex-col gap-1">
                <label htmlFor={inputId} className="font-medium text-fg">
                  Cantidad (obligatoria)
                </label>
                <InputNumber
                  id={inputId}
                  className="w-full"
                  min={0}
                  precision={2}
                  value={field.value}
                  onChange={(value) => field.onChange(value ?? 0)}
                  onBlur={field.onBlur}
                  status={fieldState.error ? 'error' : undefined}
                  aria-invalid={Boolean(fieldState.error)}
                  aria-describedby={fieldState.error ? errId : undefined}
                />
                {fieldState.error ? (
                  <p id={errId} className="m-0 text-caption text-error" role="alert">
                    <CircleAlert
                      size={14}
                      aria-hidden="true"
                      className="mr-1 inline align-text-bottom"
                    />
                    {fieldState.error.message}
                  </p>
                ) : null}
              </div>
            );
          }}
        />

        {submitted ? <Alert type="success" showIcon title={submitted} /> : null}

        <div className="flex justify-end gap-2">
          <Button
            htmlType="button"
            onClick={() => {
              reset();
              setSubmitted(null);
            }}
          >
            Limpiar
          </Button>
          <Button type="primary" htmlType="submit" icon={<Save size={16} aria-hidden="true" />}>
            Validar y guardar
          </Button>
        </div>
      </form>
    </div>
  );
}

const meta: Meta = {
  title: 'Patrones/Validación de formulario',
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Formulario vertical con **React Hook Form + Zod (`zodResolver`)** y controles visuales Ant Design en `Controller` (sin `Form` de Ant Design, cumpliendo las normas de estado único). Etiquetas siempre visibles, obligatoriedad expresada en texto, mensajes con `role="alert"` junto al campo y orden de tabulación natural.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const ValidacionInlineYTabulacion: Story = {
  render: () => <FormValidationDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const submit = canvas.getByRole('button', { name: 'Validar y guardar' });

    await userEvent.click(submit);
    await expect(
      await canvas.findByText('El código debe tener al menos 3 caracteres.'),
    ).toBeVisible();
    await expect(canvas.getByText('Ingresá una descripción.')).toBeVisible();
    await expect(canvas.getByText('Indicá una cantidad mayor a cero.')).toBeVisible();

    const codeInput = canvas.getByLabelText('Código (obligatorio)');
    const descriptionInput = canvas.getByLabelText('Descripción (obligatoria)');
    const quantityInput = canvas.getByLabelText('Cantidad (obligatoria)');

    await userEvent.click(codeInput);
    await userEvent.type(codeInput, 'DEMO-10');
    await userEvent.tab();
    await expect(descriptionInput).toHaveFocus();

    await userEvent.type(descriptionInput, 'Artículo de prueba');
    await userEvent.tab();
    await expect(quantityInput).toHaveFocus();

    await userEvent.clear(quantityInput);
    await userEvent.type(quantityInput, '5');
    await userEvent.click(submit);

    await waitFor(() => expect(canvas.getByText('Formulario válido: DEMO-10 (5).')).toBeVisible());
  },
};
