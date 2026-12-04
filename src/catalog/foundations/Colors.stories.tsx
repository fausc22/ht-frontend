import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Alert, Card, Tag } from 'antd';
import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import { BRANDS } from '@/theme/brands';
import { contrastRatio } from '@/theme/color';
import { createPalette, type Tone } from '@/theme/palette';
import { SCHEMES } from '@/theme/tokens';
import { BRAND_IDS, type ResolvedAppearance } from '@/theme/types';

function Swatch({
  label,
  tokenName,
  bgClass,
  value,
  textClass = 'text-fg',
}: {
  label: string;
  tokenName: string;
  bgClass: string;
  value: string;
  textClass?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-control border border-line bg-surface p-3">
      <span
        aria-hidden="true"
        className={`${bgClass} size-10 shrink-0 rounded-control border border-line-control`}
      />
      <div className="min-w-0">
        <p className={`m-0 text-body font-medium ${textClass}`}>{label}</p>
        <p className="m-0 font-mono text-caption text-fg-secondary">
          {tokenName} · {value}
        </p>
      </div>
    </div>
  );
}

function ToneRow({
  name,
  tone,
  onSolid,
  surface,
}: {
  name: string;
  tone: Tone;
  onSolid: string;
  surface: string;
}) {
  const states: Array<{ label: string; hex: string }> = [
    { label: 'Sólido', hex: tone.solid },
    { label: 'Suave', hex: tone.soft },
  ];

  return (
    <div className="flex flex-col gap-2 rounded-control border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium capitalize text-fg">{name}</span>
        <span className="font-mono text-caption text-fg-secondary">
          onSolid {contrastRatio(onSolid, tone.solid).toFixed(2)}:1 · texto sobre tinte{' '}
          {contrastRatio(tone.solid, tone.soft).toFixed(2)}:1 · sólido/superficie{' '}
          {contrastRatio(tone.solid, surface).toFixed(2)}:1
        </span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {states.map((state) => (
          <div key={state.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-7 shrink-0 rounded-control border border-line-control"
              style={{ backgroundColor: state.hex }}
            />
            <span className="text-caption text-fg-secondary">
              {state.label}: <code className="font-mono">{state.hex}</code>
            </span>
          </div>
        ))}
      </div>
      <p className="m-0 font-mono text-caption text-fg-muted">
        hover {tone.hover} · active {tone.active} · softHover {tone.softHover} · border{' '}
        {tone.border}
      </p>
    </div>
  );
}

function ColorsCatalog() {
  return (
    <div className="flex flex-col gap-6">
      <Alert
        type="info"
        showIcon
        title="Fuente única en src/theme/"
        description="Los valores mostrados se leen directamente desde SCHEMES, BRANDS y createPalette(). Cambiá Tema y Perfil en la barra superior para verificar el tema activo."
      />

      <Card title="Superficies y texto (variables del tema activo)">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Swatch
            label="Lienzo (canvas)"
            tokenName="bg-canvas"
            bgClass="bg-canvas"
            value="var(--erp-color-canvas)"
          />
          <Swatch
            label="Superficie (surface)"
            tokenName="bg-surface"
            bgClass="bg-surface"
            value="var(--erp-color-surface)"
          />
          <Swatch
            label="Elevada (raised)"
            tokenName="bg-raised"
            bgClass="bg-raised"
            value="var(--erp-color-raised)"
          />
          <Swatch
            label="Acento activo"
            tokenName="bg-accent"
            bgClass="bg-accent"
            value="var(--erp-color-accent)"
          />
          <Swatch
            label="Acento suave"
            tokenName="bg-accent-soft"
            bgClass="bg-accent-soft"
            value="var(--erp-color-accent-soft)"
          />
          <Swatch
            label="Texto sobre sólido"
            tokenName="bg-on-solid"
            bgClass="bg-on-solid"
            value="var(--erp-color-on-solid)"
          />
        </div>
      </Card>

      {(['light', 'dark'] as const satisfies readonly ResolvedAppearance[]).map((appearance) => {
        const scheme = SCHEMES[appearance];
        const palette = createPalette(appearance, 'ht-semillas');
        const label = appearance === 'light' ? 'Claro' : 'Oscuro';

        return (
          <Card
            key={appearance}
            title={`Paleta ${label} — semánticos y derivados (base HT Semillas)`}
          >
            <div className="flex flex-col gap-3">
              <p className="m-0 font-mono text-caption text-fg-secondary">
                canvas {scheme.canvas} · surface {scheme.surface} · raised {scheme.raised}
                {appearance === 'dark' ? ' (provisional)' : ''} · text {scheme.text} · secondary{' '}
                {scheme.textSecondary} · muted {scheme.textMuted} · divider {scheme.divider} ·
                controlBorder {scheme.controlBorder}
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {(
                  [
                    ['accent', palette.accent],
                    ['success', palette.success],
                    ['warning', palette.warning],
                    ['error', palette.error],
                    ['info', palette.info],
                  ] as const
                ).map(([toneName, tone]) => (
                  <ToneRow
                    key={toneName}
                    name={toneName}
                    tone={tone}
                    onSolid={scheme.onSolid}
                    surface={scheme.surface}
                  />
                ))}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function BrandProfilesCatalog() {
  return (
    <div className="flex flex-col gap-4">
      <Alert
        type="warning"
        showIcon
        title="Perfiles visuales provisionales"
        description="Los acentos y las iniciales son provisionales (no hay logos validados). Seleccionar un perfil visual en Storybook no representa empresa activa ni permisos."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {BRAND_IDS.map((id) => {
          const brand = BRANDS[id];
          const light = createPalette('light', id);
          const dark = createPalette('dark', id);
          return (
            <Card key={id} title={`${brand.displayName} (${brand.mark})`}>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Tag color="warning" icon={<Info size={14} aria-hidden="true" />}>
                    {brand.provisional ? 'Provisional' : 'Validado'}
                  </Tag>
                  <span className="font-mono text-caption text-fg-secondary">id: {brand.id}</span>
                </div>
                <p className="m-0 text-body text-fg-secondary">
                  Acento claro: <code className="font-mono text-fg">{brand.accent.light}</code>{' '}
                  (contraste texto blanco{' '}
                  {contrastRatio(SCHEMES.light.onSolid, light.accent.solid).toFixed(2)}:1)
                </p>
                <p className="m-0 text-body text-fg-secondary">
                  Acento oscuro: <code className="font-mono text-fg">{brand.accent.dark}</code>{' '}
                  (contraste texto oscuro{' '}
                  {contrastRatio(SCHEMES.dark.onSolid, dark.accent.solid).toFixed(2)}:1)
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function ContrastCatalog() {
  return (
    <div className="flex flex-col gap-4">
      {(['light', 'dark'] as const).map((appearance) => {
        const scheme = SCHEMES[appearance];
        const rows = [
          {
            pair: 'Texto / superficie',
            ratio: contrastRatio(scheme.text, scheme.surface),
            min: 4.5,
          },
          {
            pair: 'Texto / lienzo',
            ratio: contrastRatio(scheme.text, scheme.canvas),
            min: 4.5,
          },
          {
            pair: 'Texto secundario / superficie',
            ratio: contrastRatio(scheme.textSecondary, scheme.surface),
            min: 4.5,
          },
          {
            pair: 'Texto auxiliar / lienzo',
            ratio: contrastRatio(scheme.textMuted, scheme.canvas),
            min: 4.5,
          },
          {
            pair: 'Borde de control / lienzo',
            ratio: contrastRatio(scheme.controlBorder, scheme.canvas),
            min: 3,
          },
          {
            pair: 'Borde de control / superficie',
            ratio: contrastRatio(scheme.controlBorder, scheme.surface),
            min: 3,
          },
        ];

        return (
          <Card
            key={appearance}
            title={`Contrastes medidos — tema ${appearance === 'light' ? 'claro' : 'oscuro'}`}
          >
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {rows.map((row) => {
                const ok = row.ratio >= row.min;
                return (
                  <li
                    key={row.pair}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="text-body text-fg">{row.pair}</span>
                    <Tag
                      color={ok ? 'success' : 'error'}
                      icon={
                        ok ? (
                          <CircleCheck size={14} aria-hidden="true" />
                        ) : (
                          <CircleAlert size={14} aria-hidden="true" />
                        )
                      }
                    >
                      {row.ratio.toFixed(2)}:1 (mín. {row.min}:1)
                    </Tag>
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}

const meta: Meta = {
  title: 'Fundaciones/Colores y paletas',
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Paletas neutras, colores semánticos, perfiles visuales provisionales (HT Semillas y Mahonega) y verificación de contraste WCAG 2.2 AA calculada directamente desde `src/theme/`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const PaletasYSemanticos: Story = {
  render: () => <ColorsCatalog />,
};

export const PerfilesVisualesProvisionales: Story = {
  render: () => <BrandProfilesCatalog />,
};

export const MatrizDeContrastes: Story = {
  render: () => <ContrastCatalog />,
};
