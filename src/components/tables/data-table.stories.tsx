import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from 'antd';
import { Eye } from 'lucide-react';
import { useMemo, useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { StatusBadge, type StatusTone } from '../ui/status-badge';
import { DataTable, type DataTableColumn } from './data-table';

interface DemoItem {
  id: string;
  code: string;
  title: string;
  category: string;
  status: StatusTone;
  statusLabel: string;
  amount: string;
}

const DEMO_ITEMS: DemoItem[] = [
  {
    id: 'row-1',
    code: 'REG-001',
    title: 'Registro de ejemplo uno',
    category: 'Tipo A',
    status: 'success',
    statusLabel: 'Activo',
    amount: '$ 14.500,00',
  },
  {
    id: 'row-2',
    code: 'REG-002',
    title: 'Registro de ejemplo dos',
    category: 'Tipo B',
    status: 'warning',
    statusLabel: 'Pendiente',
    amount: '$ 3.200,50',
  },
  {
    id: 'row-3',
    code: 'REG-003',
    title: 'Registro de ejemplo tres',
    category: 'Tipo A',
    status: 'info',
    statusLabel: 'Revisión',
    amount: '$ 890,00',
  },
  {
    id: 'row-4',
    code: 'REG-004',
    title: 'Registro de ejemplo cuatro con descripción extensa para validar ancho',
    category: 'Tipo C',
    status: 'neutral',
    statusLabel: 'Borrador',
    amount: '$ 25.000,00',
  },
  {
    id: 'row-5',
    code: 'REG-005',
    title: 'Registro de ejemplo cinco',
    category: 'Tipo B',
    status: 'error',
    statusLabel: 'Observado',
    amount: '$ 1.150,75',
  },
  {
    id: 'row-6',
    code: 'REG-006',
    title: 'Registro de ejemplo seis',
    category: 'Tipo A',
    status: 'success',
    statusLabel: 'Activo',
    amount: '$ 7.400,00',
  },
];

const COLUMNS: DataTableColumn<DemoItem>[] = [
  {
    id: 'code',
    header: 'Código',
    cell: (row) => <span className="font-mono">{row.code}</span>,
    sortable: true,
    priority: 'primary',
    width: 120,
  },
  {
    id: 'title',
    header: 'Descripción',
    cell: (row) => row.title,
    sortable: true,
    priority: 'primary',
  },
  {
    id: 'category',
    header: 'Clasificación',
    cell: (row) => row.category,
    priority: 'secondary',
  },
  {
    id: 'status',
    header: 'Estado',
    cell: (row) => <StatusBadge tone={row.status}>{row.statusLabel}</StatusBadge>,
    priority: 'primary',
  },
  {
    id: 'amount',
    header: 'Importe',
    cell: (row) => <span className="tabular-nums">{row.amount}</span>,
    align: 'end',
    sortable: true,
    priority: 'secondary',
  },
];

function InteractiveDataTableDemo({
  mobileMode = 'scroll',
}: {
  mobileMode?: 'scroll' | 'priority' | 'cards';
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(3);
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc' | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Simulated server response: the table receives only the current page.
  const pageRows = useMemo(() => {
    const copy = [...DEMO_ITEMS];
    if (sortCol && sortDir) {
      copy.sort((a, b) => {
        const left = sortCol === 'code' ? a.code : sortCol === 'amount' ? a.amount : a.title;
        const right = sortCol === 'code' ? b.code : sortCol === 'amount' ? b.amount : b.title;
        const cmp = left.localeCompare(right, 'es');
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    const start = (page - 1) * pageSize;
    return copy.slice(start, start + pageSize);
  }, [page, pageSize, sortCol, sortDir]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4 text-caption text-fg-secondary">
        <span data-testid="dt-selection-state">Seleccionados totales: {selectedIds.length}</span>
        <span data-testid="dt-sort-state">
          Orden: {sortCol ? `${sortCol} (${sortDir})` : 'ninguno'}
        </span>
      </div>

      <DataTable<DemoItem>
        ariaLabel="Tabla de registros de ejemplo"
        rows={pageRows}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        pagination={{
          page,
          pageSize,
          total: DEMO_ITEMS.length,
          pageSizeOptions: [3, 6],
          onChange: (nextPage, nextPageSize) => {
            setPage(nextPage);
            setPageSize(nextPageSize);
          },
        }}
        sort={{
          columnId: sortCol,
          direction: sortDir,
          onChange: (columnId, direction) => {
            setSortCol(columnId);
            setSortDir(direction);
          },
        }}
        selection={{
          selectedIds,
          onChange: setSelectedIds,
        }}
        rowActions={(row) => (
          <Button
            size="small"
            icon={<Eye size={14} aria-hidden="true" />}
            aria-label={`Ver detalle de ${row.code}`}
          >
            Ver
          </Button>
        )}
        mobile={{
          mode: mobileMode,
          renderCard:
            mobileMode === 'cards'
              ? (row) => (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-caption text-fg-secondary">{row.code}</span>
                      <StatusBadge tone={row.status}>{row.statusLabel}</StatusBadge>
                    </div>
                    <p className="m-0 font-medium text-fg">{row.title}</p>
                    <p className="m-0 text-body tabular-nums text-fg">{row.amount}</p>
                  </div>
                )
              : undefined,
        }}
      />
    </div>
  );
}

const meta: Meta<typeof DataTable<DemoItem>> = {
  title: 'Componentes empresariales/DataTable',
  component: DataTable,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Tabla controlada sobre `Table` de Ant Design. No pagina ni ordena en cliente; la selección de cabecera abarca solo la página visible conservando selecciones previas de otras páginas.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DataTable<DemoItem>>;

export const InteractivoPaginacionOrdenYSeleccion: Story = {
  render: () => <InteractiveDataTableDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Select visible rows on page 1 (3 rows).
    const headerCheckbox = canvas.getByRole('checkbox', {
      name: 'Seleccionar todos los registros de la página visible',
    });
    await userEvent.click(headerCheckbox);
    await expect(canvas.getByTestId('dt-selection-state')).toHaveTextContent(
      'Seleccionados totales: 3',
    );

    // Go to page 2 and verify page 1 selection is preserved without selecting page 2.
    await userEvent.click(canvas.getByRole('button', { name: 'Página 2' }));
    await expect(canvas.getByText('REG-004')).toBeVisible();
    await expect(canvas.getByTestId('dt-selection-state')).toHaveTextContent(
      'Seleccionados totales: 3',
    );

    // Header checkbox on page 2 selects only page 2 (total becomes 6); unchecking removes only page 2.
    const page2HeaderCheckbox = canvas.getByRole('checkbox', {
      name: 'Seleccionar todos los registros de la página visible',
    });
    await expect(page2HeaderCheckbox).not.toBeChecked();
    await userEvent.click(page2HeaderCheckbox);
    await expect(canvas.getByTestId('dt-selection-state')).toHaveTextContent(
      'Seleccionados totales: 6',
    );
    await userEvent.click(page2HeaderCheckbox);
    await expect(canvas.getByTestId('dt-selection-state')).toHaveTextContent(
      'Seleccionados totales: 3',
    );

    // Trigger controlled sort on Código.
    await userEvent.click(canvas.getByRole('columnheader', { name: 'Código' }));
    await expect(canvas.getByTestId('dt-sort-state')).toHaveTextContent('Orden: code (asc)');
  },
};

export const Cargando: Story = {
  render: () => (
    <DataTable<DemoItem>
      ariaLabel="Tabla cargando"
      rows={[]}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      loading
    />
  ),
};

export const VacioInicial: Story = {
  render: () => (
    <DataTable<DemoItem>
      ariaLabel="Tabla sin registros"
      rows={[]}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      empty={{
        kind: 'empty',
        title: 'Todavía no hay registros',
        description: 'Agregá el primer registro para verlo listado acá.',
      }}
    />
  ),
};

export const SinResultadosFiltrados: Story = {
  render: () => (
    <DataTable<DemoItem>
      ariaLabel="Tabla sin coincidencias"
      rows={[]}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      empty={{
        kind: 'filtered',
        title: 'Sin coincidencias para los filtros actuales',
        description: 'Limpiá o modificá los criterios de búsqueda.',
      }}
    />
  ),
};

export const ConErrorYReintento: Story = {
  render: () => (
    <DataTable<DemoItem>
      ariaLabel="Tabla con error"
      rows={[]}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      error={{
        message: 'No pudimos consultar el listado de ejemplo.',
        requestId: 'req-table-42',
        onRetry: () => undefined,
      }}
    />
  ),
};

export const StickyHeaderYTextoLargo: Story = {
  render: () => (
    <DataTable<DemoItem>
      ariaLabel="Tabla con encabezado fijo"
      rows={DEMO_ITEMS}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      stickyHeader
      rowActions={(row) => (
        <Button size="small" aria-label={`Ver ${row.code}`}>
          Ver
        </Button>
      )}
    />
  ),
};

export const MovilScroll: Story = {
  globals: {
    viewport: { value: 'mobile', isRotated: false },
  },
  render: () => <InteractiveDataTableDemo mobileMode="scroll" />,
};

export const MovilPrioridad: Story = {
  globals: {
    viewport: { value: 'mobile', isRotated: false },
  },
  render: () => <InteractiveDataTableDemo mobileMode="priority" />,
};

export const MovilTarjetas: Story = {
  globals: {
    viewport: { value: 'mobile', isRotated: false },
  },
  render: () => <InteractiveDataTableDemo mobileMode="cards" />,
};
