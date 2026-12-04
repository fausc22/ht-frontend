import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from 'antd';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableColumn } from '@/components/tables/data-table';
import { AppProviders } from '@/providers/app-providers';
import { BREAKPOINTS } from '@/theme/tokens';

interface Row {
  id: string;
  code: string;
  extra: string;
}

const COLUMNS: DataTableColumn<Row>[] = [
  {
    id: 'code',
    header: 'Código',
    cell: (r) => r.code,
    sortable: true,
    priority: 'primary',
  },
  {
    id: 'extra',
    header: 'Detalle secundario',
    cell: (r) => r.extra,
    priority: 'secondary',
  },
];

const PAGE_1: Row[] = [
  { id: '1', code: 'B-002', extra: 'Secundario 1' },
  { id: '2', code: 'A-001', extra: 'Secundario 2' },
];

const PAGE_2: Row[] = [
  { id: '3', code: 'C-003', extra: 'Secundario 3' },
  { id: '4', code: 'D-004', extra: 'Secundario 4' },
];

function stubMobileViewport(isMobile: boolean) {
  const original = window.matchMedia;
  window.matchMedia = ((query: string) =>
    ({
      media: query,
      matches: query.includes(`${BREAKPOINTS.md - 1}px`) ? isMobile : false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
      onchange: null,
    }) as MediaQueryList) as typeof window.matchMedia;
  return () => {
    window.matchMedia = original;
  };
}

describe('DataTable', () => {
  let restoreMedia: (() => void) | undefined;

  afterEach(() => {
    restoreMedia?.();
    restoreMedia = undefined;
  });

  it('never slices rows in memory and emits controlled pagination events', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();

    // Intentionally pass more rows than pageSize and page > 1 to prove DataTable never slices `rows`.
    render(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={[...PAGE_1, ...PAGE_2]}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          pagination={{ page: 2, pageSize: 2, total: 10, onChange: onPageChange }}
        />
      </AppProviders>,
    );

    expect(screen.getByText('B-002')).toBeInTheDocument();
    expect(screen.getByText('D-004')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Página 3' }));
    expect(onPageChange).toHaveBeenCalledWith(3, 2);
  });

  it('does not sort rows in client and emits asc -> desc -> null cycles', async () => {
    const onSortChange = vi.fn();
    const user = userEvent.setup();

    const { rerender } = render(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={PAGE_1}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          sort={{ columnId: null, direction: null, onChange: onSortChange }}
        />
      </AppProviders>,
    );

    // B-002 stays before A-001 because DataTable never sorts in memory.
    const bodyText = document.querySelector('tbody')?.textContent ?? '';
    expect(bodyText.indexOf('B-002')).toBeLessThan(bodyText.indexOf('A-001'));

    await user.click(screen.getByRole('columnheader', { name: 'Código' }));
    expect(onSortChange).toHaveBeenNthCalledWith(1, 'code', 'asc');

    rerender(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={PAGE_1}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          sort={{ columnId: 'code', direction: 'asc', onChange: onSortChange }}
        />
      </AppProviders>,
    );
    await user.click(screen.getByRole('columnheader', { name: 'Código' }));
    expect(onSortChange).toHaveBeenNthCalledWith(2, 'code', 'desc');

    rerender(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={PAGE_1}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          sort={{ columnId: 'code', direction: 'desc', onChange: onSortChange }}
        />
      </AppProviders>,
    );
    await user.click(screen.getByRole('columnheader', { name: 'Código' }));
    expect(onSortChange).toHaveBeenNthCalledWith(3, null, null);
  });

  it('selects/deselects only visible page IDs and preserves IDs from other pages', async () => {
    const onSelectionChange = vi.fn();
    const user = userEvent.setup();

    // Consumer already holds selection ['1', '2'] from page 1 while rendering page 2.
    const { rerender } = render(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={PAGE_2}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          selection={{ selectedIds: ['1', '2'], onChange: onSelectionChange }}
        />
      </AppProviders>,
    );

    const headerCb = screen.getByRole('checkbox', {
      name: 'Seleccionar todos los registros de la página visible',
    });
    expect(headerCb).not.toBeChecked();

    await user.click(headerCb);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['1', '2', '3', '4']);

    // Unchecking page 2 header must keep ['1', '2'] untouched.
    rerender(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={PAGE_2}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          selection={{ selectedIds: ['1', '2', '3', '4'], onChange: onSelectionChange }}
        />
      </AppProviders>,
    );
    await user.click(headerCb);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['1', '2']);
  });

  it('throws in non-production if getRowId returns empty or duplicate IDs', () => {
    expect(() =>
      render(
        <AppProviders persist={false}>
          <DataTable<Row> rows={PAGE_1} columns={COLUMNS} getRowId={() => ''} />
        </AppProviders>,
      ),
    ).toThrow(/non-empty string/);

    expect(() =>
      render(
        <AppProviders persist={false}>
          <DataTable<Row> rows={PAGE_1} columns={COLUMNS} getRowId={() => 'dup'} />
        </AppProviders>,
      ),
    ).toThrow(/duplicate row id/);
  });

  it('renders error with retry, empty vs filtered states, and explicit rowActions', async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();

    const { rerender } = render(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={[]}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          error={{ message: 'Falla de red', requestId: 'req-99', onRetry }}
        />
      </AppProviders>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Falla de red');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={[]}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          empty={{ kind: 'filtered', title: 'Sin coincidencias' }}
        />
      </AppProviders>,
    );
    expect(screen.getByText('Sin coincidencias')).toBeInTheDocument();

    rerender(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={PAGE_1}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          rowActions={(row) => <Button size="small">Ver {row.code}</Button>}
        />
      </AppProviders>,
    );
    expect(screen.getByRole('button', { name: 'Ver B-002' })).toBeInTheDocument();
  });

  it('supports mobile priority mode, cards mode, and cards fallback to scroll', async () => {
    restoreMedia = stubMobileViewport(true);
    const onSelectionChange = vi.fn();
    const user = userEvent.setup();

    const { rerender } = render(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={PAGE_1}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          mobile={{ mode: 'priority' }}
        />
      </AppProviders>,
    );
    expect(screen.getByRole('columnheader', { name: 'Código' })).toBeInTheDocument();
    expect(
      screen.queryByRole('columnheader', { name: 'Detalle secundario' }),
    ).not.toBeInTheDocument();

    rerender(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={PAGE_1}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          selection={{ selectedIds: [], onChange: onSelectionChange }}
          rowActions={(row) => <Button size="small">Acción {row.code}</Button>}
          mobile={{
            mode: 'cards',
            renderCard: (row) => <div data-testid={`card-${row.id}`}>{row.code}</div>,
          }}
        />
      </AppProviders>,
    );

    const card1 = screen.getByTestId('card-1').closest('li');
    expect(card1).not.toBeNull();
    expect(
      within(card1 as HTMLElement).getByRole('button', { name: 'Acción B-002' }),
    ).toBeInTheDocument();
    await user.click(
      within(card1 as HTMLElement).getByRole('checkbox', { name: 'Seleccionar registro 1' }),
    );
    expect(onSelectionChange).toHaveBeenCalledWith(['1']);

    // Cards mode without renderCard falls back to scroll table showing all columns.
    rerender(
      <AppProviders persist={false}>
        <DataTable<Row>
          rows={PAGE_1}
          columns={COLUMNS}
          getRowId={(r) => r.id}
          mobile={{ mode: 'cards' }}
        />
      </AppProviders>,
    );
    expect(screen.getByRole('columnheader', { name: 'Detalle secundario' })).toBeInTheDocument();
  });
});
