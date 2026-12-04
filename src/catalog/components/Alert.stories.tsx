import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Alert } from 'antd';

const meta: Meta<typeof Alert> = {
  title: 'Componentes/Retroalimentación/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: {
    type: 'info',
    showIcon: true,
    title: 'Aviso operativo de ejemplo',
    description: 'Mensaje breve con información contextual para la persona usuaria.',
    closable: false,
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['success', 'info', 'warning', 'error'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** avisos persistentes dentro de una pantalla, sección o formulario (validaciones de cabecera, advertencias operativas, errores de respuesta). **Convención:** usar `showIcon` para no depender solo del color y `title` según Ant Design 6.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Configurable: Story = {
  parameters: { a11y: { test: 'error' } },
};

export const TiposSemanticos: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => (
    <div className="flex flex-col gap-3">
      <Alert
        type="success"
        showIcon
        title="Cambios guardados"
        description="Operación de ejemplo."
      />
      <Alert type="warning" showIcon title="Revisá los datos antes de continuar" />
      <Alert
        type="error"
        showIcon
        title="No se pudo completar la operación"
        description="Error de ejemplo."
      />
      <Alert type="info" showIcon title="Información de contexto" closable />
    </div>
  ),
};
