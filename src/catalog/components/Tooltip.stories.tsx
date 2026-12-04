import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, Tooltip } from 'antd';
import { HelpCircle } from 'lucide-react';

const meta: Meta<typeof Tooltip> = {
  title: 'Componentes/Retroalimentación/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** aclaración breve sobre un botón secundario o icono auxiliar. **Cuándo evitarlo:** no ocultar datos indispensables o errores de validación dentro de un tooltip (en pantallas táctiles no existe hover). Hereda el tema en portal.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

export const AyudaContextual: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => (
    <div className="flex items-center gap-3 p-4">
      <Tooltip title="Exporta el listado visible en formato de planilla">
        <Button>Exportar</Button>
      </Tooltip>
      <Tooltip title="Ayuda breve sobre el campo">
        <Button aria-label="Más información" icon={<HelpCircle size={16} aria-hidden="true" />} />
      </Tooltip>
    </div>
  ),
};
