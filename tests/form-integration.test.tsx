import { zodResolver } from '@hookform/resolvers/zod';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, Input } from 'antd';
import { Controller, useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AppProviders } from '@/providers/app-providers';

const schema = z.object({
  name: z.string().min(3, 'Ingresá al menos 3 caracteres.'),
});

type Values = z.infer<typeof schema>;

/** Test-only form: React Hook Form owns the state, Ant Design only renders. */
function ProbeForm({ onValid }: { onValid: (values: Values) => void }) {
  const { control, handleSubmit } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  });

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate>
      <Controller
        name="name"
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Input {...field} aria-label="Nombre" status={fieldState.error ? 'error' : ''} />
            {fieldState.error ? <p role="alert">{fieldState.error.message}</p> : null}
          </>
        )}
      />
      <Button htmlType="submit">Guardar</Button>
    </form>
  );
}

describe('React Hook Form + Zod + Ant Design', () => {
  it('shows the Zod message and does not submit invalid data', async () => {
    const onValid = vi.fn();
    const user = userEvent.setup();
    render(
      <AppProviders>
        <ProbeForm onValid={onValid} />
      </AppProviders>,
    );

    await user.type(screen.getByLabelText('Nombre'), 'ab');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Ingresá al menos 3 caracteres.');
    expect(onValid).not.toHaveBeenCalled();
  });

  it('submits the parsed values once the input is valid', async () => {
    const onValid = vi.fn();
    const user = userEvent.setup();
    render(
      <AppProviders>
        <ProbeForm onValid={onValid} />
      </AppProviders>,
    );

    await user.type(screen.getByLabelText('Nombre'), 'Maíz');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(onValid).toHaveBeenCalledTimes(1));
    expect(onValid.mock.calls[0]?.[0]).toEqual({ name: 'Maíz' });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
