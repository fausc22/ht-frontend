import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Card } from 'antd';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT } from '@/theme/tokens';

function TypographyCatalog() {
  const levels = [
    {
      label: 'Título de página',
      token: 'text-page',
      px: FONT_SIZE.page,
      className: 'text-page font-semibold',
    },
    {
      label: 'Título de sección',
      token: 'text-section',
      px: FONT_SIZE.section,
      className: 'text-section font-semibold',
    },
    {
      label: 'Subtítulo',
      token: 'text-subsection',
      px: FONT_SIZE.subsection,
      className: 'text-subsection font-semibold',
    },
    { label: 'Cuerpo general', token: 'text-body', px: FONT_SIZE.body, className: 'text-body' },
    {
      label: 'Auxiliar / nota',
      token: 'text-caption',
      px: FONT_SIZE.caption,
      className: 'text-caption text-fg-secondary',
    },
  ];

  const weights = [
    { label: 'Regular', weight: FONT_WEIGHT.regular, className: 'font-normal' },
    { label: 'Medium', weight: FONT_WEIGHT.medium, className: 'font-medium' },
    { label: 'Semibold', weight: FONT_WEIGHT.semibold, className: 'font-semibold' },
    { label: 'Bold', weight: FONT_WEIGHT.bold, className: 'font-bold' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card title="Familia tipográfica y jerarquía">
        <div className="flex flex-col gap-4">
          <p className="m-0 font-mono text-caption text-fg-secondary">
            sans: {FONT_FAMILY.sans} · interlineado cuerpo: {LINE_HEIGHT.body.toFixed(2)} · títulos:{' '}
            {LINE_HEIGHT.heading}
          </p>
          {levels.map((level) => (
            <div key={level.token} className="border-b border-line pb-3 last:border-b-0 last:pb-0">
              <p className={`m-0 text-fg ${level.className}`}>
                {level.label} — {level.px} px
              </p>
              <p className="m-0 font-mono text-caption text-fg-muted">{level.token}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Pesos disponibles">
          <div className="flex flex-col gap-2">
            {weights.map((item) => (
              <p key={item.weight} className={`m-0 text-subsection text-fg ${item.className}`}>
                {item.label} ({item.weight}) — Gestión operativa diaria
              </p>
            ))}
          </div>
        </Card>

        <Card title="Cifras tabulares (tabular-nums)">
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-body">
              <span className="text-fg-secondary">Cantidad base</span>
              <span className="text-right tabular-nums">1.111,00</span>
              <span className="text-fg-secondary">Importe unitario</span>
              <span className="text-right tabular-nums">8.888,88</span>
              <span className="text-fg-secondary">Total</span>
              <span className="text-right font-semibold tabular-nums">10.000,00</span>
            </div>
            <p className="m-0 text-caption text-fg-secondary">
              Los importes llegan como cadenas desde el backend; en tablas y totales se alinean a la
              derecha con <code className="font-mono">tabular-nums</code>.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

const meta: Meta = {
  title: 'Fundaciones/Tipografía',
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Inter variable autoalojada (OFL-1.1) sin solicitudes externas, escala base de 14 px y cifras tabulares para cantidades e importes.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const EscalaYCifrasTabulares: Story = {
  render: () => <TypographyCatalog />,
};
