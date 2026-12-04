import { zodResolver } from '@hookform/resolvers/zod';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from 'antd';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { expect, userEvent, within } from 'storybook/test';
import { z } from 'zod';
import { MoneyInput } from './money-input';

function MoneyInputPlayDemo() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <div className="flex max-w-sm flex-col gap-3">
      <MoneyInput
        label="Importe de ejemplo"
        currency="ARS"
        maxScale={2}
        allowNegative
        value={value}
        onChange={setValue}
      />
      <p className="m-0 font-mono text-caption text-fg-secondary" data-testid="money-canonical">
        Canónico: {value === null ? 'null' : `"${value}"`}
      </p>
    </div>
  );
}

const MoneyFormSchema = z.object({
  amount: z
    .string()
    .nullable()
    .refine((value): value is string => typeof value === 'string' && value.length > 0, {
      message: 'Ingresá un importe obligatorio.',
    }),
});

function MoneyFormRhfDemo() {
  const [submitted, setSubmitted] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof MoneyFormSchema>, unknown, z.output<typeof MoneyFormSchema>>({
    resolver: zodResolver(MoneyFormSchema),
    defaultValues: { amount: null },
  });

  return (
    <form
      onSubmit={handleSubmit((values) => setSubmitted(values.amount))}
      className="flex max-w-sm flex-col gap-3"
    >
      <Controller
        name="amount"
        control={control}
        render={({ field }) => (
          <MoneyInput
            label="Importe validado (RHF + Zod)"
            currency="USD"
            maxScale={2}
            required
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={errors.amount?.message}
          />
        )}
      />
      <div className="flex items-center gap-3">
        <Button type="primary" htmlType="submit">
          Enviar
        </Button>
        {submitted !== null ? (
          <span className="font-mono text-caption text-fg-secondary">
            Enviado: &quot;{submitted}&quot;
          </span>
        ) : null}
      </div>
    </form>
  );
}

const meta: Meta<typeof MoneyInput> = {
  title: 'Componentes empresariales/MoneyInput',
  component: MoneyInput,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Campo monetario controlado sobre `Input` + `Decimal.js` (`inputMode="decimal"`). Emite cadenas canónicas (`null` cuando está vacío, `"0"` para cero explícito) y rechaza formatos ambiguos al pegar.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof MoneyInput>;

export const EscrituraPegadoAmbiguoYVacioVsCero: Story = {
  render: () => <MoneyInputPlayDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Importe de ejemplo' });

    // Explicit zero emits "0".
    await userEvent.type(input, '0');
    await expect(canvas.getByTestId('money-canonical')).toHaveTextContent('Canónico: "0"');

    // Clearing emits null immediately.
    await userEvent.clear(input);
    await expect(canvas.getByTestId('money-canonical')).toHaveTextContent('Canónico: null');

    // Ambiguous paste "1.234" is rejected with alert and keeps canonical null.
    await userEvent.click(input);
    await userEvent.paste('1.234');
    await expect(canvas.getByRole('alert')).toHaveTextContent(/ambiguo/i);
    await expect(canvas.getByTestId('money-canonical')).toHaveTextContent('Canónico: null');

    // Typing valid es-AR amount emits canonical string and formats miles on blur.
    await userEvent.type(input, '1234,50');
    await userEvent.tab();
    await expect(canvas.getByTestId('money-canonical')).toHaveTextContent('Canónico: "1234.50"');
    await expect(input).toHaveValue('1.234,50');
  },
};

export const ConReactHookFormYZod: Story = {
  render: () => <MoneyFormRhfDemo />,
};

export const DeshabilitadoYMaxSafeInteger: Story = {
  args: {
    label: 'Importe superior a MAX_SAFE_INTEGER',
    currency: 'ARS',
    value: '9007199254740993.25',
    disabled: true,
    onChange: () => undefined,
  },
};
