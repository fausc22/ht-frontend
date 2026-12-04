import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import {
  healthDelayedHandler,
  healthNetworkErrorHandler,
  healthOkHandler,
  healthProblemHandler,
} from '../../../.storybook/mocks/health';
import { BackendStatus } from '@/features/system/components/backend-status';

const meta: Meta<typeof BackendStatus> = {
  title: 'Sistema/BackendStatus',
  component: BackendStatus,
  parameters: {
    // Runs against isolated MSW handlers rather than Autodocs concurrent renders so each state
    // controls `GET /api/v1/health/live` without racing other mounted previews.
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Componente real de conectividad contra `GET /api/v1/health/live` ejercitado únicamente en Storybook con **Mock Service Worker (MSW 2)** sin backend ni base de datos. Cada historia verifica un estado del contrato (`HealthLive` o `ProblemDetails` RFC 9457).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof BackendStatus>;

export const BackendDisponible: Story = {
  beforeEach({ msw }) {
    msw.use(healthOkHandler());
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText('Backend disponible')).toBeVisible();
  },
};

export const RespuestaDemorada: Story = {
  beforeEach({ msw }) {
    msw.use(healthDelayedHandler(1_200));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Verificando conexión')).toBeVisible();
    await expect(
      await canvas.findByText('Backend disponible', undefined, { timeout: 5_000 }),
    ).toBeVisible();
  },
};

export const RespuestaProblemDetails: Story = {
  beforeEach({ msw }) {
    msw.use(healthProblemHandler());
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // `useHealthLive` retries a 500 response once after ~1 s before settling.
    await expect(
      await canvas.findByText('Error de respuesta', undefined, { timeout: 5_000 }),
    ).toBeVisible();
    await expect(canvas.getByText('El servidor tuvo un problema inesperado.')).toBeVisible();
    await expect(canvas.getByText('0b9f0f7e-65a0-4d57-9a6e-5a6f2c1d3e4f')).toBeVisible();
  },
};

export const ErrorDeRed: Story = {
  beforeEach({ msw }) {
    msw.use(healthNetworkErrorHandler());
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // `useHealthLive` retries network failures once after ~1 s before settling.
    await expect(
      await canvas.findByText('Backend no disponible', undefined, { timeout: 5_000 }),
    ).toBeVisible();
    await expect(canvas.getByText('No se pudo conectar con el servidor.')).toBeVisible();
  },
};
