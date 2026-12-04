import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MoneyDisplay } from './money-display';

const meta: Meta<typeof MoneyDisplay> = {
  title: 'Componentes empresariales/MoneyDisplay',
  component: MoneyDisplay,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Presentación monetaria desde cadenas canónicas (`Decimal.js`, sin `Number` ni `Intl`). Distingue `null`/`undefined` («Sin importe») y cadenas no canónicas («Importe inválido»).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof MoneyDisplay>;

export const CasosDePresentacion: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-2 rounded-card border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-4">
        <span className="text-caption text-fg-secondary">ARS estándar</span>
        <MoneyDisplay value="12345.50" currency="ARS" align="end" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-caption text-fg-secondary">USD negativo</span>
        <MoneyDisplay value="-1234.50" currency="USD" align="end" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-caption text-fg-secondary">Entero mayor a MAX_SAFE_INTEGER</span>
        <MoneyDisplay value="9007199254740993.25" currency="ARS" align="end" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-caption text-fg-secondary">Redondeo visual HALF_UP (2 dec.)</span>
        <MoneyDisplay value="10.505" currency="EUR" fractionDigits={2} align="end" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-caption text-fg-secondary">Sin valor (`null`)</span>
        <MoneyDisplay value={null} currency="ARS" align="end" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-caption text-fg-secondary">Cadena inválida</span>
        <MoneyDisplay value="12,34abc" currency="ARS" align="end" />
      </div>
    </div>
  ),
};
