import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Package } from 'lucide-react';
import { StatCard } from './stat-card';

const meta: Meta<typeof StatCard> = {
  title: 'Componentes empresariales/StatCard',
  component: StatCard,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Tarjeta neutral de indicador ya formateado. Muestra etiqueta, valor con cifras tabulares, unidad opcional, estado cargando y estado sin datos. No calcula ni interpreta variaciones.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof StatCard>;

export const Variantes: Story = {
  render: () => (
    <div className="grid gap-4 md:grid-cols-3">
      <StatCard
        label="Volumen de ejemplo"
        value="12.450,00"
        unit="unidades"
        icon={<Package size={18} aria-hidden="true" />}
        hint="Dato ficticio de referencia"
      />
      <StatCard label="Indicador en espera" value={null} loading />
      <StatCard label="Indicador sin registros" value={null} empty hint="Sin datos cargados" />
    </div>
  ),
};
