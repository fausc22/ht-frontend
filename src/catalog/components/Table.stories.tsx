import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Alert, Empty, Table, Tag, type TableColumnsType } from 'antd';
import { Ban, CircleCheck, Clock } from 'lucide-react';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

interface SampleRow {
  key: string;
  code: string;
  description: string;
  status: 'active' | 'pending' | 'blocked';
  /** Strings on purpose: never use Number for quantities or monetary amounts. */
  quantity: string;
  amount: string;
}

const ROWS: SampleRow[] = [
  {
    key: '1',
    code: 'DEMO-001',
    description: 'Registro de ejemplo uno',
    status: 'active',
    quantity: '1.250,00',
    amount: '48.900,50',
  },
  {
    key: '2',
    code: 'DEMO-002',
    description: 'Registro de ejemplo dos',
    status: 'pending',
    quantity: '80,00',
    amount: '3.120,00',
  },
  {
    key: '3',
    code: 'DEMO-003',
    description: 'Registro de ejemplo tres',
    status: 'blocked',
    quantity: '12,50',
    amount: '960,75',
  },
];

const STATUS_VIEW = {
  active: { label: 'Activo', color: 'success', icon: CircleCheck },
  pending: { label: 'Pendiente', color: 'warning', icon: Clock },
  blocked: { label: 'Bloqueado', color: 'error', icon: Ban },
} as const;

const COLUMNS: TableColumnsType<SampleRow> = [
  { title: 'Código', dataIndex: 'code', key: 'code' },
  { title: 'Descripción', dataIndex: 'description', key: 'description' },
  {
    title: 'Estado',
    dataIndex: 'status',
    key: 'status',
    render: (status: SampleRow['status']) => {
      const view = STATUS_VIEW[status];
      const Icon = view.icon;
      return (
        <Tag color={view.color} icon={<Icon size={14} aria-hidden="true" />}>
          {view.label}
        </Tag>
      );
    },
  },
  {
    title: 'Cantidad',
    dataIndex: 'quantity',
    key: 'quantity',
    align: 'right',
    render: (value: string) => <span className="tabular-nums">{value}</span>,
  },
  {
    title: 'Importe',
    dataIndex: 'amount',
    key: 'amount',
    align: 'right',
    render: (value: string) => <span className="tabular-nums">{value}</span>,
  },
];

function SelectableTableDemo() {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <div className="flex flex-col gap-3">
      <Alert
        type="info"
        showIcon
        title="Datos ficticios"
        description="Grilla de demostración sobre Table nativa de Ant Design. El scroll horizontal queda contenido dentro de la tabla."
      />
      <Table<SampleRow>
        columns={COLUMNS}
        dataSource={ROWS}
        pagination={false}
        scroll={{ x: 'max-content' }}
        rowSelection={{
          selectedRowKeys: selected,
          onChange: (keys) => setSelected(keys.map(String)),
        }}
      />
      <p
        className="m-0 text-caption text-fg-secondary"
        aria-live="polite"
        data-testid="table-count"
      >
        {selected.length === 0
          ? 'Ningún registro seleccionado.'
          : `${selected.length} registro(s) seleccionado(s).`}
      </p>
    </div>
  );
}

const meta: Meta<typeof Table> = {
  title: 'Componentes/Datos/Table',
  component: Table,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** grillas administrativas con selección, orden y paginación. **Convenciones ERP:** montos y cantidades como cadenas alineadas a la derecha con `tabular-nums`, altura de fila ajustada por densidad (`44 px` normal / `36 px` compacta) y `scroll={{ x: "max-content" }}` para no desbordar la página. No construir `DataTable` propio en esta etapa.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Table>;

export const SeleccionDeFilas: Story = {
  render: () => <SelectableTableDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkboxes = canvas.getAllByRole('checkbox');
    // checkboxes[0] is "select all"; checkboxes[1] selects the first demo row.
    const firstRowCheckbox = checkboxes[1];
    if (!firstRowCheckbox) throw new Error('Expected row selection checkbox');
    await userEvent.click(firstRowCheckbox);
    await expect(canvas.getByTestId('table-count')).toHaveTextContent(
      '1 registro(s) seleccionado(s).',
    );
  },
};

export const CargandoYVacio: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Table<SampleRow> columns={COLUMNS} dataSource={ROWS} loading pagination={false} />
      <Table<SampleRow>
        columns={COLUMNS}
        dataSource={[]}
        pagination={false}
        locale={{ emptyText: <Empty description="Sin registros de ejemplo" /> }}
      />
    </div>
  ),
};
