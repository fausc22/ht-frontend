import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Alert, Button, Card, Input } from 'antd';
import { expect, userEvent, within } from 'storybook/test';
import { useTheme } from '@/providers/theme-provider';
import { CARD_PADDING, CONTROL_HEIGHT, TABLE_ROW_HEIGHT } from '@/theme/tokens';

function DensityAndFocusCatalog() {
  const { preferences } = useTheme();
  const currentDensity = preferences.density;

  return (
    <div className="flex flex-col gap-6">
      <Card title={`Densidad activa: ${currentDensity === 'compact' ? 'Compacta' : 'Normal'}`}>
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 md:grid-cols-3">
            {(['normal', 'compact', 'touch'] as const).map((mode) => {
              const heights = CONTROL_HEIGHT[mode];
              return (
                <div key={mode} className="rounded-control border border-line bg-surface p-3">
                  <p className="m-0 font-semibold capitalize text-fg">{mode}</p>
                  <p className="m-0 font-mono text-caption text-fg-secondary">
                    sm {heights.sm} px · md {heights.md} px · lg {heights.lg} px
                  </p>
                  {mode !== 'touch' ? (
                    <p className="m-0 font-mono text-caption text-fg-muted">
                      fila tabla {TABLE_ROW_HEIGHT[mode]} px · card {CARD_PADDING[mode]} px
                    </p>
                  ) : (
                    <p className="m-0 text-caption text-fg-muted">
                      Aplica con @media (pointer: coarse)
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <Alert
            type="info"
            showIcon
            title="Viewport vs puntero táctil"
            description="Cambiar el tamaño de pantalla en Storybook no activa pointer: coarse. Los objetivos táctiles de 44 px se verifican mediante pruebas de navegador en Playwright."
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button type="primary" size="small">
              Pequeño
            </Button>
            <Button type="primary">Estándar</Button>
            <Button type="primary" size="large">
              Grande
            </Button>
            <Input
              aria-label="Campo de muestra de altura"
              placeholder="Campo estándar"
              className="w-56"
            />
          </div>
        </div>
      </Card>

      <Card title="Foco visible y navegación por teclado">
        <div className="flex flex-col gap-3">
          <p className="m-0 text-body text-fg-secondary">
            Todos los elementos interactivos muestran un contorno visible del color del acento al
            recibir foco por teclado (<code className="font-mono">:focus-visible</code>). Probá con
            la tecla Tab.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="primary">Primera parada</Button>
            <Button>Segunda parada</Button>
            <a
              href="#foco-ejemplo"
              onClick={(event) => event.preventDefault()}
              className="rounded-control px-2 py-1 text-body font-medium text-accent underline"
            >
              Enlace enfocado
            </a>
          </div>
        </div>
      </Card>
    </div>
  );
}

const meta: Meta = {
  title: 'Fundaciones/Densidad y foco',
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Escala de alturas por densidad (`Normal`, `Compacta`, `touch`), conservación del texto base en 14 px e indicador de foco visible.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const DensidadYFoco: Story = {
  render: () => <DensityAndFocusCatalog />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('button', { name: 'Primera parada' });
    const second = canvas.getByRole('button', { name: 'Segunda parada' });
    const link = canvas.getByRole('link', { name: 'Enlace enfocado' });

    first.focus();
    await expect(first).toHaveFocus();
    await userEvent.tab();
    await expect(second).toHaveFocus();
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};
