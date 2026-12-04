import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { DateRangeFilter, type CivilDateRange } from './date-range-filter';

function DateRangeFilterDemo() {
  const [range, setRange] = useState<CivilDateRange | null>({
    from: '2026-03-01',
    to: '2026-03-15',
  });

  return (
    <div className="flex max-w-md flex-col gap-3">
      <DateRangeFilter label="Período de consulta" value={range} onChange={setRange} />
      <p className="m-0 font-mono text-caption text-fg-secondary" data-testid="civil-range-value">
        {range ? `${range.from ?? 'null'} .. ${range.to ?? 'null'}` : 'null'}
      </p>
    </div>
  );
}

const meta: Meta<typeof DateRangeFilter> = {
  title: 'Componentes empresariales/DateRangeFilter',
  component: DateRangeFilter,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Filtro de rango de fechas civiles sobre `DatePicker.RangePicker`. Muestra `DD/MM/YYYY` y emite cadenas `YYYY-MM-DD` sin convertir a `Date.toISOString()`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DateRangeFilter>;

export const EmisionCivilYSeleccionDeCalendario: Story = {
  render: () => <DateRangeFilterDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const inputs = canvas.getAllByPlaceholderText('DD/MM/AAAA');
    const startInput = inputs[0];
    const endInput = inputs[1];
    if (!startInput || !endInput) throw new Error('Expected start and end date inputs');

    // Initial DD/MM/YYYY rendering matches civil dates without timezone shift.
    await expect(startInput).toHaveValue('01/03/2026');
    await expect(endInput).toHaveValue('15/03/2026');
    await expect(canvas.getByTestId('civil-range-value')).toHaveTextContent(
      '2026-03-01 .. 2026-03-15',
    );

    // Pick new dates from the calendar popup for March 2026.
    await userEvent.click(startInput);
    const day10 = await screen.findByTitle('2026-03-10');
    await waitFor(() => expect(day10).toBeVisible());
    await userEvent.click(day10);

    const day20 = await screen.findByTitle('2026-03-20');
    await userEvent.click(day20);

    await waitFor(() =>
      expect(canvas.getByTestId('civil-range-value')).toHaveTextContent('2026-03-10 .. 2026-03-20'),
    );
    await expect(startInput).toHaveValue('10/03/2026');
    await expect(endInput).toHaveValue('20/03/2026');
  },
};

export const VacioYDeshabilitado: Story = {
  args: {
    label: 'Período bloqueado',
    value: null,
    disabled: true,
    onChange: () => undefined,
  },
};
