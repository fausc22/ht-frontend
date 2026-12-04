'use client';

import {
  Alert,
  App,
  Button,
  Card,
  Checkbox,
  DatePicker,
  Descriptions,
  Drawer,
  Input,
  Modal,
  Select,
  Skeleton,
  Table,
  Tag,
  type TableColumnsType,
} from 'antd';
import {
  Ban,
  Bell,
  CircleAlert,
  CircleCheck,
  Clock,
  Download,
  Info,
  PanelRight,
  Pencil,
  Plus,
  Printer,
  Save,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

/** Marks every sample on screen as fictitious. Nothing here comes from the backend. */
function SampleNote({ children }: { children: ReactNode }) {
  return <p className="m-0 text-caption text-fg-muted">{children}</p>;
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="font-medium text-fg">
        {label}
      </label>
      {children}
      {hint}
    </div>
  );
}

// ------------------------------------------------------------------ Typography

export function TypographySample() {
  return (
    <Card title="Tipografía y jerarquía">
      <div className="flex flex-col gap-3">
        <p className="m-0 text-page font-semibold text-fg">Título de página, 24 px</p>
        <p className="m-0 text-section font-semibold text-fg">Título de sección, 18 px</p>
        <p className="m-0 text-subsection font-semibold text-fg">Subtítulo, 16 px</p>
        <p className="m-0 text-body text-fg">
          Texto general, 14 px. Inter es la familia principal, con Segoe UI y la fuente del sistema
          como alternativas.
        </p>
        <p className="m-0 text-body text-fg-secondary">
          Texto secundario sobre la misma superficie.
        </p>
        <p className="m-0 text-caption text-fg-muted">Texto auxiliar, 12 px.</p>
        <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-t border-line pt-3 text-body">
          <span className="text-fg-secondary">Cantidad</span>
          <span className="text-right tabular-nums" data-testid="tabular-sample">
            1.111,00
          </span>
          <span className="text-fg-secondary">Importe</span>
          <span className="text-right tabular-nums">8.888,88</span>
          <span className="text-fg-secondary">Total</span>
          <span className="text-right font-semibold tabular-nums">10.000,00</span>
        </div>
        <SampleNote>
          Las columnas numéricas usan cifras tabulares para que los dígitos se alineen. Valores de
          ejemplo.
        </SampleNote>
      </div>
    </Card>
  );
}

// --------------------------------------------------------------------- Colors

const SWATCHES: ReadonlyArray<{ name: string; className: string }> = [
  { name: 'canvas', className: 'bg-canvas' },
  { name: 'surface', className: 'bg-surface' },
  { name: 'raised', className: 'bg-raised' },
  { name: 'accent', className: 'bg-accent' },
  { name: 'accent-soft', className: 'bg-accent-soft' },
  { name: 'success', className: 'bg-success' },
  { name: 'warning', className: 'bg-warning' },
  { name: 'error', className: 'bg-error' },
  { name: 'info', className: 'bg-info' },
];

export function ColorSample() {
  return (
    <Card title="Colores semánticos">
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
        {SWATCHES.map((swatch) => (
          <li key={swatch.name} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`${swatch.className} size-8 shrink-0 rounded-control border border-line-control`}
            />
            <span className="text-caption text-fg-secondary">{swatch.name}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// -------------------------------------------------------------------- Buttons

const ACTIONS: ReadonlyArray<{ label: string; icon: LucideIcon; type?: 'primary' }> = [
  { label: 'Nuevo', icon: Plus, type: 'primary' },
  { label: 'Editar', icon: Pencil },
  { label: 'Guardar', icon: Save },
  { label: 'Imprimir', icon: Printer },
  { label: 'Exportar', icon: Download },
];

export function ButtonSample() {
  const [loading, setLoading] = useState(false);

  return (
    <Card title="Botones y acciones">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Acciones habituales">
          {ACTIONS.map(({ label, icon: Icon, type }) => (
            <Button key={label} type={type} icon={<Icon size={16} aria-hidden="true" />}>
              {label}
            </Button>
          ))}
          <Button>Cancelar</Button>
          <Button danger icon={<Trash2 size={16} aria-hidden="true" />}>
            Eliminar
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="primary" size="small">
            Pequeño
          </Button>
          <Button type="primary">Normal</Button>
          <Button type="primary" size="large">
            Grande
          </Button>
          <Button type="link">Enlace</Button>
          <Button type="text">Texto</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="primary" disabled>
            Deshabilitado
          </Button>
          <Button disabled>Deshabilitado</Button>
          <Button
            type="primary"
            loading={loading}
            onClick={() => {
              setLoading(true);
              window.setTimeout(() => setLoading(false), 1500);
            }}
          >
            {loading ? 'Guardando…' : 'Simular guardado'}
          </Button>
        </div>
        <SampleNote>
          Las acciones principales llevan etiqueta visible; el icono acompaña, no reemplaza, al
          texto.
        </SampleNote>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------- Forms

export function FormSample() {
  const id = useId();
  const [value, setValue] = useState('');
  const errorId = `${id}-error`;
  const hasError = value.trim().length === 0;

  return (
    <Card title="Controles de formulario">
      <div className="flex flex-col gap-4">
        <Field label="Descripción" htmlFor={`${id}-input`}>
          <Input
            id={`${id}-input`}
            placeholder="Texto de ejemplo"
            allowClear
            value={value}
            onChange={(event) => setValue(event.target.value)}
            status={hasError ? 'error' : undefined}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : undefined}
          />
          {hasError ? (
            <span id={errorId} className="text-caption text-error" role="alert">
              <CircleAlert size={14} aria-hidden="true" className="mr-1 inline align-text-bottom" />
              La descripción es obligatoria. Validación de ejemplo junto al campo.
            </span>
          ) : null}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Depósito" htmlFor={`${id}-select`}>
            <Select
              id={`${id}-select`}
              placeholder="Seleccionar"
              options={[
                { value: 'a', label: 'Opción de ejemplo A' },
                { value: 'b', label: 'Opción de ejemplo B' },
                { value: 'c', label: 'Opción de ejemplo C' },
              ]}
            />
          </Field>
          <Field label="Fecha" htmlFor={`${id}-date`}>
            <DatePicker
              id={`${id}-date`}
              className="w-full"
              format="DD/MM/YYYY"
              placeholder="dd/mm/aaaa"
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Checkbox>Opción marcable</Checkbox>
          <Checkbox defaultChecked>Opción marcada</Checkbox>
          <Checkbox disabled>Deshabilitada</Checkbox>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Campo deshabilitado" htmlFor={`${id}-disabled`}>
            <Input id={`${id}-disabled`} value="No editable" disabled />
          </Field>
          <Field label="Campo de solo lectura" htmlFor={`${id}-readonly`}>
            <Input id={`${id}-readonly`} value="Solo lectura" readOnly />
          </Field>
        </div>
      </div>
    </Card>
  );
}

// ------------------------------------------------------------------- Feedback

export function FeedbackSample() {
  const [loading, setLoading] = useState(false);

  return (
    <Card title="Estados y alertas">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Etiquetas de estado">
          <Tag color="success" icon={<CircleCheck size={14} aria-hidden="true" />}>
            Activo
          </Tag>
          <Tag color="warning" icon={<Clock size={14} aria-hidden="true" />}>
            Pendiente
          </Tag>
          <Tag color="error" icon={<Ban size={14} aria-hidden="true" />}>
            Bloqueado
          </Tag>
          <Tag color="processing" icon={<Info size={14} aria-hidden="true" />}>
            En revisión
          </Tag>
          <Tag>Sin estado</Tag>
        </div>
        <div className="flex flex-col gap-2">
          <Alert
            type="success"
            showIcon
            title="Cambios guardados"
            description="Mensaje de ejemplo."
          />
          <Alert type="warning" showIcon title="Revisá los datos antes de continuar" />
          <Alert
            type="error"
            showIcon
            title="No se pudo completar la operación"
            description="Error de ejemplo."
          />
          <Alert type="info" showIcon title="Información de ejemplo" />
        </div>
        <div className="flex flex-col gap-2">
          <Button onClick={() => setLoading((current) => !current)} aria-pressed={loading}>
            {loading ? 'Ocultar carga' : 'Mostrar estado de carga'}
          </Button>
          {loading ? <Skeleton active paragraph={{ rows: 2 }} /> : null}
        </div>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------- Table

interface DemoRow {
  key: string;
  code: string;
  description: string;
  status: 'active' | 'pending' | 'blocked';
  /** Strings on purpose: the project never uses `Number` for quantities or amounts. */
  quantity: string;
  amount: string;
}

const DEMO_ROWS: DemoRow[] = [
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
  {
    key: '4',
    code: 'DEMO-004',
    description: 'Registro de ejemplo cuatro',
    status: 'active',
    quantity: '4.000,00',
    amount: '152.300,00',
  },
];

const STATUS_VIEW = {
  active: { label: 'Activo', color: 'success', icon: CircleCheck },
  pending: { label: 'Pendiente', color: 'warning', icon: Clock },
  blocked: { label: 'Bloqueado', color: 'error', icon: Ban },
} as const;

const COLUMNS: TableColumnsType<DemoRow> = [
  { title: 'Código', dataIndex: 'code', key: 'code' },
  { title: 'Descripción', dataIndex: 'description', key: 'description' },
  {
    title: 'Estado',
    dataIndex: 'status',
    key: 'status',
    render: (status: DemoRow['status']) => {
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

export function TableSample() {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <Card title="Tabla con selección de registros">
      <div className="flex flex-col gap-3">
        <Alert
          type="info"
          showIcon
          title="Datos ficticios"
          description="Estas filas son de demostración visual. No provienen del backend ni de ninguna empresa."
        />
        <Table<DemoRow>
          columns={COLUMNS}
          dataSource={DEMO_ROWS}
          pagination={false}
          // Wide tables scroll inside their own container, never the page.
          scroll={{ x: 'max-content' }}
          rowSelection={{
            selectedRowKeys: selected,
            onChange: (keys) => setSelected(keys.map(String)),
          }}
        />
        <p className="m-0 text-caption text-fg-secondary" aria-live="polite">
          {selected.length === 0
            ? 'Ningún registro seleccionado.'
            : `${selected.length} registro(s) seleccionado(s).`}
        </p>
      </div>
    </Card>
  );
}

// ------------------------------------------------------------------- Overlays

export function OverlaySample() {
  const { notification } = App.useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <Card title="Modal, drawer y notificaciones">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            danger
            icon={<Trash2 size={16} aria-hidden="true" />}
            onClick={() => setModalOpen(true)}
          >
            Abrir confirmación
          </Button>
          <Button
            icon={<PanelRight size={16} aria-hidden="true" />}
            onClick={() => setDrawerOpen(true)}
          >
            Abrir detalle
          </Button>
          <Button
            icon={<Bell size={16} aria-hidden="true" />}
            onClick={() =>
              notification.info({
                title: 'Notificación de ejemplo',
                description: 'Se muestra en un portal y respeta el tema activo.',
              })
            }
          >
            Mostrar notificación
          </Button>
        </div>
        <SampleNote>
          Las operaciones destructivas piden una confirmación explícita. Esta no elimina nada.
        </SampleNote>
      </div>

      <Modal
        open={modalOpen}
        title="Eliminar registro de demostración"
        okText="Eliminar"
        cancelText="Cancelar"
        okButtonProps={{ danger: true }}
        onOk={() => setModalOpen(false)}
        onCancel={() => setModalOpen(false)}
      >
        <p className="m-0">
          Esta ventana es solo una demostración visual. No existe ningún registro ni se elimina
          ningún dato.
        </p>
      </Modal>

      <Drawer
        open={drawerOpen}
        title="Detalle del registro (demostración)"
        // Side panel on desktop, nearly full width on phones.
        size="min(480px, 100vw)"
        onClose={() => setDrawerOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDrawerOpen(false)}>Cerrar</Button>
          </div>
        }
      >
        <Descriptions
          column={1}
          size="small"
          items={[
            { key: 'code', label: 'Código', children: 'DEMO-001' },
            { key: 'description', label: 'Descripción', children: 'Registro de ejemplo uno' },
            { key: 'status', label: 'Estado', children: 'Activo' },
          ]}
        />
      </Drawer>
    </Card>
  );
}
