import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ErrorState } from './error-state';

const meta: Meta<typeof ErrorState> = {
  title: 'Componentes empresariales/ErrorState',
  component: ErrorState,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Presentación segura de errores recuperables. Muestra mensajes aptos para la persona usuaria, identificador de correlación opcional (`requestId`) y acción de reintento; nunca expone trazas ni HTML.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ErrorState>;

export const ConReintentoYRequestId: Story = {
  args: {
    title: 'No pudimos obtener la información',
    message: 'El servidor respondió con un error inesperado. Intentá nuevamente en unos instantes.',
    requestId: '0b9f0f7e-65a0-4d57-9a6e-5a6f2c1d3e4f',
    onRetry: () => undefined,
  },
};

export const SinAccionDeReintento: Story = {
  args: {
    message: 'No tenés disponibilidad temporal para consultar esta vista.',
  },
};
