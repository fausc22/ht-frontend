import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Alert, Card } from 'antd';
import {
  Ban,
  Building2,
  CircleAlert,
  CircleCheck,
  Clock,
  Download,
  Filter,
  Info,
  Monitor,
  Moon,
  PanelLeft,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Search,
  Sun,
  Trash2,
  type LucideIcon,
} from 'lucide-react';

const ICONS: ReadonlyArray<{ name: string; icon: LucideIcon; usage: string }> = [
  { name: 'Plus', icon: Plus, usage: 'Nuevo registro' },
  { name: 'Pencil', icon: Pencil, usage: 'Editar' },
  { name: 'Save', icon: Save, usage: 'Guardar' },
  { name: 'Trash2', icon: Trash2, usage: 'Eliminar' },
  { name: 'Printer', icon: Printer, usage: 'Imprimir' },
  { name: 'Download', icon: Download, usage: 'Exportar' },
  { name: 'Search', icon: Search, usage: 'Buscar' },
  { name: 'Filter', icon: Filter, usage: 'Filtrar' },
  { name: 'RefreshCw', icon: RefreshCw, usage: 'Reintentar / actualizar' },
  { name: 'CircleCheck', icon: CircleCheck, usage: 'Estado activo / éxito' },
  { name: 'Clock', icon: Clock, usage: 'Estado pendiente' },
  { name: 'Ban', icon: Ban, usage: 'Estado bloqueado' },
  { name: 'CircleAlert', icon: CircleAlert, usage: 'Error / alerta' },
  { name: 'Info', icon: Info, usage: 'Información' },
  { name: 'Building2', icon: Building2, usage: 'Contexto empresa (futuro)' },
  { name: 'PanelLeft', icon: PanelLeft, usage: 'Menú lateral (futuro)' },
  { name: 'Sun', icon: Sun, usage: 'Tema claro' },
  { name: 'Moon', icon: Moon, usage: 'Tema oscuro' },
  { name: 'Monitor', icon: Monitor, usage: 'Tema del sistema' },
];

function IconsCatalog() {
  return (
    <div className="flex flex-col gap-4">
      <Alert
        type="info"
        showIcon
        title="Convención de iconografía"
        description="Se utiliza lucide-react en tamaños de 14, 16 y 20 px. Cuando el icono acompaña a una etiqueta visible lleva aria-hidden='true'; si actúa solo, el botón debe llevar aria-label."
      />
      <Card title="Iconos de Lucide">
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {ICONS.map(({ name, icon: Icon, usage }) => (
            <li
              key={name}
              className="flex items-center gap-3 rounded-control border border-line bg-surface p-3"
            >
              <Icon size={18} aria-hidden="true" className="shrink-0 text-fg" />
              <div className="min-w-0">
                <p className="m-0 font-mono text-body font-medium text-fg">{name}</p>
                <p className="m-0 text-caption text-fg-secondary">{usage}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

const meta: Meta = {
  title: 'Fundaciones/Iconografía',
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Conjunto de iconos Lucide empleados en acciones, estados y preferencias del ERP, junto con sus reglas de accesibilidad.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const Lucide: Story = {
  render: () => <IconsCatalog />,
};
