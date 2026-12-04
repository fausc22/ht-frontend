import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Download, Plus } from 'lucide-react';
import { PageHeader } from './page-header';
import { StatusBadge } from './status-badge';

const meta: Meta<typeof PageHeader> = {
  title: 'Componentes empresariales/PageHeader',
  component: PageHeader,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Encabezado reutilizable de vista administrativa. Admite título (`h1`), descripción, contexto, breadcrumbs compuestos y como máximo una acción primaria acompañada de acciones secundarias.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof PageHeader>;

export const Completo: Story = {
  args: {
    title: 'Listado de ejemplo',
    description:
      'Vista administrativa de referencia con datos ficticios. Las acciones y rutas pertenecen al ejemplo visual.',
    breadcrumbs: (
      <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
        <li>Inicio</li>
        <li aria-hidden="true">/</li>
        <li>Sección ejemplo</li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="font-medium text-fg">
          Listado
        </li>
      </ol>
    ),
    context: <StatusBadge tone="info">Modo demostración</StatusBadge>,
    secondaryActions: [
      { key: 'export', label: 'Exportar', icon: <Download size={16} aria-hidden="true" /> },
    ],
    primaryAction: {
      key: 'new',
      label: 'Nuevo registro',
      icon: <Plus size={16} aria-hidden="true" />,
    },
  },
};

export const SoloTitulo: Story = {
  args: {
    title: 'Encabezado mínimo de ejemplo',
  },
};

export const TextoExtensoEnMovil: Story = {
  globals: {
    viewport: { value: 'mobile', isRotated: false },
  },
  args: {
    title: 'Título extenso de ejemplo para verificar el ajuste en pantallas estrechas',
    description:
      'Descripción suficientemente larga como para ocupar varias líneas y validar que las acciones se reubiquen debajo sin desbordamiento horizontal.',
    context: <StatusBadge tone="neutral">Referencia</StatusBadge>,
    secondaryActions: [
      { key: 'export', label: 'Exportar', icon: <Download size={16} aria-hidden="true" /> },
    ],
    primaryAction: {
      key: 'new',
      label: 'Nuevo',
      icon: <Plus size={16} aria-hidden="true" />,
    },
  },
};
