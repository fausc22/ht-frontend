import { zodResolver } from '@hookform/resolvers/zod';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { MoneyDisplay } from '@/components/forms/money-display';
import { MoneyInput } from '@/components/forms/money-input';
import { AppProviders } from '@/providers/app-providers';

describe('MoneyDisplay', () => {
  it('renders exact values above MAX_SAFE_INTEGER, empty states, and invalid strings', () => {
    render(
      <AppProviders persist={false}>
        <div>
          <MoneyDisplay value="9007199254740993.25" currency="ARS" align="end" />
          <MoneyDisplay value={null} currency="ARS" />
          <MoneyDisplay value="12abc" currency="USD" />
        </div>
      </AppProviders>,
    );

    expect(screen.getByText('$ 9.007.199.254.740.993,25')).toHaveClass(
      'tabular-nums',
      'text-right',
    );
    expect(screen.getByText('Sin importe')).toBeInTheDocument();
    expect(screen.getByText('Importe inválido')).toBeInTheDocument();
  });
});

describe('MoneyInput', () => {
  it('distinguishes empty (null) from zero ("0") and keeps precision above MAX_SAFE_INTEGER', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    function Wrapper() {
      const [val, setVal] = useState<string | null>(null);
      return (
        <MoneyInput
          label="Monto"
          value={val}
          allowNegative
          onChange={(next) => {
            setVal(next);
            onChange(next);
          }}
        />
      );
    }

    render(
      <AppProviders persist={false}>
        <Wrapper />
      </AppProviders>,
    );

    const input = screen.getByRole('textbox', { name: 'Monto' });
    expect(input).toHaveAttribute('inputmode', 'decimal');

    await user.type(input, '0');
    expect(onChange).toHaveBeenLastCalledWith('0');

    await user.clear(input);
    expect(onChange).toHaveBeenLastCalledWith(null);

    await user.type(input, '9007199254740993,25');
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith('9007199254740993.25');
    expect(input).toHaveValue('9.007.199.254.740.993,25');
  });

  it('rejects ambiguous paste and errors on excess maxScale without silent truncation', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    function Wrapper() {
      const [val, setVal] = useState<string | null>(null);
      return (
        <MoneyInput
          label="Precio"
          maxScale={2}
          value={val}
          onChange={(next) => {
            setVal(next);
            onChange(next);
          }}
        />
      );
    }

    render(
      <AppProviders persist={false}>
        <Wrapper />
      </AppProviders>,
    );

    const input = screen.getByRole('textbox', { name: 'Precio' });
    await user.click(input);
    await user.paste('1.234');
    expect(screen.getByRole('alert').textContent).toMatch(/ambiguo/i);
    expect(onChange).not.toHaveBeenCalled();

    // Valid paste with currency symbol and spaces works immediately.
    await user.paste('$ 1.234,50');
    expect(onChange).toHaveBeenLastCalledWith('1234.50');

    // Excess decimal places trigger error on blur, keep the visible text, and drop the
    // previous canonical so a form cannot submit it.
    await user.clear(input);
    await user.type(input, '10,123');
    onChange.mockClear();
    await user.tab();
    expect(screen.getByRole('alert').textContent).toMatch(/máximo 2 decimales/i);
    expect(input).toHaveValue('10,123');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('does not submit a previous canonical amount when the visible value is invalid', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    const schema = z.object({
      amount: z
        .string()
        .nullable()
        .refine((value): value is string => typeof value === 'string' && value.length > 0, {
          message: 'Importe requerido',
        }),
    });

    function RhForm() {
      const { control, handleSubmit } = useForm<
        z.input<typeof schema>,
        unknown,
        z.output<typeof schema>
      >({
        resolver: zodResolver(schema),
        defaultValues: { amount: null },
      });

      return (
        <form onSubmit={handleSubmit((data) => onSubmit(data))}>
          <Controller
            name="amount"
            control={control}
            render={({ field }) => (
              <MoneyInput
                label="Importe RHF inválido"
                maxScale={2}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <button type="submit">Guardar importe</button>
        </form>
      );
    }

    render(
      <AppProviders persist={false}>
        <RhForm />
      </AppProviders>,
    );

    const input = screen.getByRole('textbox', { name: 'Importe RHF inválido' });
    await user.type(input, '10,50');
    await user.tab();
    await user.clear(input);
    await user.type(input, '10,123');

    await user.click(screen.getByRole('button', { name: 'Guardar importe' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue('10,123');
    expect(screen.getByRole('alert').textContent).toMatch(/máximo 2 decimales/i);

    await user.click(input);
    await user.keyboard('{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue('10,123');
  });

  it('guards IME composition and confirms parse on Enter without blocking form submission', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    const schema = z.object({
      amount: z
        .string()
        .nullable()
        .refine((value): value is string => typeof value === 'string' && value.length > 0, {
          message: 'Importe requerido',
        }),
    });

    function RhForm() {
      const {
        control,
        handleSubmit,
        formState: { errors },
      } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
        resolver: zodResolver(schema),
        defaultValues: { amount: null },
      });

      return (
        <form onSubmit={handleSubmit((data) => onSubmit(data))}>
          <Controller
            name="amount"
            control={control}
            render={({ field }) => (
              <MoneyInput
                label="Importe RHF"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.amount?.message}
              />
            )}
          />
          <button type="submit">Guardar</button>
        </form>
      );
    }

    render(
      <AppProviders persist={false}>
        <RhForm />
      </AppProviders>,
    );

    const input = screen.getByRole('textbox', { name: 'Importe RHF' });

    // Submit empty triggers Zod alert.
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Importe requerido');
    expect(onSubmit).not.toHaveBeenCalled();

    // IME intermediate does not emit.
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: '1' } });
    fireEvent.compositionEnd(input, {
      currentTarget: { value: '150,50' },
      target: { value: '150,50' },
    });

    // Pressing Enter inside the input commits parse and submits form.
    await user.click(input);
    await user.clear(input);
    await user.type(input, '150,50{Enter}');
    expect(onSubmit).toHaveBeenCalledWith({ amount: '150.50' });
  });
});
