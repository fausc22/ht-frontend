import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Alert, Button, Input, Space, Table, Tag, type TableColumnsType } from 'antd';
import { Ban, CircleCheck, Clock, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

interface GridRow {
  key: string;
  code: string;
  name: string;
  status: 'active' | 'pending' | 'blocked';
  amount: string;
}

const DATA: GridRow[] = [
  {
    key: '1',
    code: 'REG-101',
    name: 'Registro ficticio Alfa',
    status: 'active',
    amount: '12.400,00',
  },
  {
    key: '2',
    code: 'REG-102',
    name: 'Registro ficticio Beta',
    status: 'pending',
    amount: '3.850,00',
  },
  {
    key: '3',
    code: 'REG-103',
    name: 'Registro ficticio Gamma',
    status: 'blocked',
    amount: '940,25',
  },
];

const STATUS_META = {
  active: { label: 'Activo', color: 'success', icon: CircleCheck },
  pending: { label: 'Pendiente', color: 'warning', icon: Clock },
  blocked: { label: 'Bloqueado', color: 'error', icon: Ban },
} as const;

const COLUMNS: TableColumnsType<GridRow> = [
  { title: 'Código', dataIndex: 'code', key: 'code' },
  { title: 'Nombre', dataIndex: 'name', key: 'name' },
  {
    title: 'Estado',
    dataIndex: 'status',
    key: 'status',
    render: (status: GridRow['status']) => {
      const cfg = STATUS_META[status];
      const Icon = cfg.icon;
      return (
        <Tag color={cfg.color} icon={<Icon size={14} aria-hidden="true" />}>
          {cfg.label}
        </Tag>
      );
    },
  },
  {
    title: 'Importe',
    dataIndex: 'amount',
    key: 'amount',
    align: 'right',
    render: (value: string) => <span className="tabular-nums">{value}</span>,
  },
];

function AdminGridDemo() {
  const [query, setQuery] = useState('');
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DATA;
    return DATA.filter(
      (row) => row.code.toLowerCase().includes(q) || row.name.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="flex flex-col gap-3">
      <Alert
        type="info"
        showIcon
        title="Composición de referencia (datos ficticios)"
        description="Ejemplo armado únicamente con Table e Input nativos. La barra de filtros y DataTable reutilizables pertenecen a una etapa posterior."
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            className="w-64 max-w-full"
            aria-label="Filtrar registros de ejemplo"
            placeholder="Filtrar por código o nombre"
            prefix={<Search size={16} aria-hidden="true" />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query ? <Button onClick={() => setQuery('')}>Limpiar</Button> : null}
        </div>
        <Space wrap size="small">
          <span
            className="text-caption text-fg-secondary"
            aria-live="polite"
            data-testid="grid-selected"
          >
            {selectedKeys.length} seleccionado(s)
          </span>
          <Button type="primary" icon={<Plus size={16} aria-hidden="true" />}>
            Nuevo
          </Button>
        </Space>
      </div>
      <Table<GridRow>
        columns={COLUMNS}
        dataSource={filtered}
        pagination={false}
        scroll={{ x: 'max-content' }}
        rowSelection={{
          selectedRowKeys: selectedKeys,
          onChange: (keys) => setSelectedKeys(keys.map(String)),
        }}
      />
    </div>
  );
}

const meta: Meta = {
  title: 'Patrones/Grilla administrativa',
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Composición mínima de grilla administrativa: filtro rápido con etiqueta accesible, conteo de selección en región viva y `Table` con columnas numéricas en `tabular-nums` y `scroll={{ x: "max-content" }}`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const FiltroYSeleccion: Story = {
  render: () => <AdminGridDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkboxes = canvas.getAllByRole('checkbox');
    const firstRow = checkboxes[1];
    if (!firstRow) throw new Error('Expected row selection checkbox');
    await userEvent.click(firstRow);
    await expect(canvas.getByTestId('grid-selected')).toHaveTextContent('1 seleccionado(s)');

    const filterInput = canvas.getByLabelText('Filtrar registros de ejemplo');
    await userEvent.type(filterInput, 'Beta');
    await expect(canvas.getByText('REG-102')).toBeVisible();
    await expect(canvas.queryByText('REG-101')).not.toBeInTheDocument();
  },
};
