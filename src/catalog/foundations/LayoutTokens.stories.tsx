import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Card } from 'antd';
import { useTheme } from '@/providers/theme-provider';
import {
  BREAKPOINTS,
  createShadows,
  LAYOUT,
  MIN_SUPPORTED_WIDTH,
  RADIUS,
  SCHEMES,
  SPACING_SCALE,
} from '@/theme/tokens';

function LayoutTokensCatalog() {
  const { resolvedAppearance } = useTheme();
  const shadows = createShadows(SCHEMES[resolvedAppearance]);

  return (
    <div className="flex flex-col gap-6">
      <Card title="Escala de espaciado (unidad base 4 px)">
        <div className="flex flex-col gap-3">
          {SPACING_SCALE.map((px) => (
            <div key={px} className="flex items-center gap-4">
              <span className="w-16 font-mono text-caption text-fg-secondary">{px} px</span>
              <span
                aria-hidden="true"
                className="h-3 rounded-control bg-accent"
                style={{ width: `${px}px` }}
              />
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Bordes y radios">
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex h-12 w-36 items-center justify-center rounded-control border border-line-control bg-surface text-caption text-fg">
                Control ({RADIUS.control} px)
              </div>
              <span className="font-mono text-caption text-fg-secondary">rounded-control</span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex h-12 w-36 items-center justify-center rounded-card border border-line bg-surface text-caption text-fg">
                Tarjeta ({RADIUS.card} px)
              </div>
              <span className="font-mono text-caption text-fg-secondary">rounded-card</span>
            </div>
          </div>
        </Card>

        <Card title="Sombras y elevación">
          <div className="flex flex-col gap-3">
            <div className="rounded-card border border-line bg-surface p-3 shadow-raised">
              <p className="m-0 font-medium text-fg">Elevación sutil (raised)</p>
              <p className="m-0 font-mono text-caption text-fg-muted">{shadows.raised}</p>
            </div>
            <div className="rounded-card border border-line bg-raised p-3 shadow-overlay">
              <p className="m-0 font-medium text-fg">Capa superpuesta (overlay)</p>
              <p className="m-0 font-mono text-caption text-fg-muted">{shadows.overlay}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Breakpoints compartidos y dimensiones reservadas de layout">
        <div className="flex flex-col gap-3">
          <p className="m-0 text-body text-fg-secondary">
            Ancho mínimo soportado: <strong className="text-fg">{MIN_SUPPORTED_WIDTH} px</strong>.
            Barra lateral reservada: {LAYOUT.sidebarExpanded} px expandida /{' '}
            {LAYOUT.sidebarCollapsed} px colapsada · cabecera {LAYOUT.header} px.
          </p>
          <div className="grid gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {Object.entries(BREAKPOINTS).map(([name, width]) => (
              <div
                key={name}
                className="rounded-control border border-line bg-surface p-2 text-center"
              >
                <p className="m-0 font-mono text-caption font-semibold text-fg">{name}</p>
                <p className="m-0 font-mono text-caption text-fg-secondary">{width} px</p>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

const meta: Meta = {
  title: 'Fundaciones/Espaciado, forma y elevación',
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Escala de espaciado (múltiplos de 4 px), radios sobrios (6 y 8 px), sombras mínimas, dimensiones reservadas y breakpoints compartidos entre Ant Design y Tailwind.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const EscalasYBreakpoints: Story = {
  render: () => <LayoutTokensCatalog />,
};
