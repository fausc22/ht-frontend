import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, Dropdown, type MenuProps } from 'antd';
import { ChevronDown, Download, Pencil, Printer, Trash2 } from 'lucide-react';

const ITEMS: MenuProps['items'] = [
  { key: 'edit', label: 'Editar registro', icon: <Pencil size={14} aria-hidden="true" /> },
  { key: 'print', label: 'Imprimir comprobante', icon: <Printer size={14} aria-hidden="true" /> },
  {
    key: 'export',
    label: 'Exportar detalle',
    icon: <Download size={14} aria-hidden="true" />,
    disabled: true,
  },
  { type: 'divider' },
  {
    key: 'delete',
    label: 'Eliminar registro',
    icon: <Trash2 size={14} aria-hidden="true" />,
    danger: true,
  },
];

const meta: Meta<typeof Dropdown> = {
  title: 'Componentes/Acciones/Dropdown',
  component: Dropdown,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** agrupar acciones secundarias de una fila o cabecera cuando no caben en la barra principal. **Cuándo evitarlo:** no esconder la acción primaria (`Nuevo` o `Guardar`) dentro de un menú. Hereda el tema en portal.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Dropdown>;

export const MenuDeAcciones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Dropdown menu={{ items: ITEMS }} trigger={['click']}>
        <Button icon={<ChevronDown size={16} aria-hidden="true" />} iconPlacement="end">
          Más acciones
        </Button>
      </Dropdown>
      <Dropdown menu={{ items: ITEMS }} disabled>
        <Button disabled>Deshabilitado</Button>
      </Dropdown>
    </div>
  ),
};
