import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Select } from 'antd';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { DateRangeFilter, type CivilDateRange } from './date-range-filter';
import { FilterBar } from './filter-bar';
import { SearchInput } from './search-input';

function FilterBarDemo() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [range, setRange] = useState<CivilDateRange | null>(null);
  const [appliedSummary, setAppliedSummary] = useState('Sin filtros aplicados');

  const activeCount = [query.trim() !== '', status !== null, range !== null].filter(Boolean).length;

  return (
    <div className="flex flex-col gap-3">
      <FilterBar
        activeCount={activeCount}
        onApply={() =>
          setAppliedSummary(
            `Aplicados: q="${query}" estado="${status ?? 'todos'}" rango="${range?.from ?? ''}..${range?.to ?? ''}"`,
          )
        }
        onClear={() => {
          setQuery('');
          setStatus(null);
          setRange(null);
          setAppliedSummary('Filtros limpiados');
        }}
      >
        <SearchInput
          label="Buscar"
          ariaLabel="Buscar en filtros"
          value={query}
          onChange={setQuery}
          className="min-w-52"
        />
        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-demo-status"
            className="text-caption font-medium text-fg-secondary"
          >
            Estado
          </label>
          <Select
            id="filter-demo-status"
            allowClear
            placeholder="Todos"
            className="min-w-40"
            value={status ?? undefined}
            onChange={(next) => setStatus(next ?? null)}
            options={[
              { value: 'active', label: 'Activo' },
              { value: 'pending', label: 'Pendiente' },
            ]}
          />
        </div>
        <DateRangeFilter label="Fecha civil" value={range} onChange={setRange} />
      </FilterBar>

      <p className="m-0 text-caption text-fg-secondary" data-testid="filter-summary">
        {appliedSummary}
      </p>
    </div>
  );
}

const meta: Meta<typeof FilterBar> = {
  title: 'Componentes empresariales/FilterBar',
  component: FilterBar,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Contenedor de filtros en línea para escritorio (`md+`) que se repliega en un `Drawer` en móvil (`< md`). No lee ni muta la URL.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof FilterBar>;

export const EscritorioAplicarYLimpiar: Story = {
  render: () => <FilterBarDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole('searchbox', { name: 'Buscar en filtros' });

    await userEvent.type(search, 'DEMO-10');
    await userEvent.click(canvas.getByRole('button', { name: 'Aplicar' }));
    await expect(canvas.getByTestId('filter-summary')).toHaveTextContent('q="DEMO-10"');

    await userEvent.click(canvas.getByRole('button', { name: 'Limpiar' }));
    await expect(canvas.getByTestId('filter-summary')).toHaveTextContent('Filtros limpiados');
    await expect(search).toHaveValue('');
  },
};

export const MovilDrawer: Story = {
  globals: {
    viewport: { value: 'mobile', isRotated: false },
  },
  render: () => <FilterBarDemo />,
};
