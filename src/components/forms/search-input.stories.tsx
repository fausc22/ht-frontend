import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { SearchInput } from './search-input';

function SearchInputDemo({ delay = 150 }: { delay?: number }) {
  const [value, setValue] = useState('');
  const [emissions, setEmissions] = useState<string[]>([]);

  return (
    <div className="flex max-w-md flex-col gap-3">
      <SearchInput
        label="Búsqueda rápida"
        placeholder="Escribí un código o descripción…"
        value={value}
        delay={delay}
        onChange={setValue}
        onDebouncedChange={(next) => setEmissions((prev) => [...prev, next])}
      />
      <p className="m-0 text-caption text-fg-secondary" data-testid="search-emissions">
        Emitido: {emissions.length === 0 ? 'ninguno' : emissions.map((v) => `"${v}"`).join(' -> ')}
      </p>
    </div>
  );
}

const meta: Meta<typeof SearchInput> = {
  title: 'Componentes empresariales/SearchInput',
  component: SearchInput,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Buscador controlado con debounce (300 ms por defecto), disparo inmediato con Enter, limpieza con emisión de cadena vacía, bloqueo en composición IME y supresión de duplicados.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SearchInput>;

export const DebounceYEnter: Story = {
  render: () => <SearchInputDemo delay={150} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('searchbox', { name: 'Búsqueda rápida' });

    await userEvent.type(input, 'semilla');
    await waitFor(() =>
      expect(canvas.getByTestId('search-emissions')).toHaveTextContent('Emitido: "semilla"'),
    );

    // Immediate Enter with new text bypasses debounce timer.
    await userEvent.type(input, ' 2026{Enter}');
    await expect(canvas.getByTestId('search-emissions')).toHaveTextContent(
      'Emitido: "semilla" -> "semilla 2026"',
    );
  },
};

export const Deshabilitado: Story = {
  args: {
    label: 'Búsqueda deshabilitada',
    value: 'Consulta fija',
    disabled: true,
    onChange: () => undefined,
  },
};
