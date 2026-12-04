'use client';

import { Alert, Card, Radio } from 'antd';
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTheme } from '@/providers/theme-provider';
import { BRANDS } from '@/theme/brands';
import { APPEARANCES, BRAND_IDS, DENSITIES, type Appearance, type Density } from '@/theme/types';
import {
  ButtonSample,
  ColorSample,
  FeedbackSample,
  FormSample,
  OverlaySample,
  TableSample,
  TypographySample,
} from './visual-lab-samples';

const APPEARANCE_VIEW: Record<Appearance, { label: string; icon: LucideIcon }> = {
  light: { label: 'Claro', icon: Sun },
  dark: { label: 'Oscuro', icon: Moon },
  system: { label: 'Sistema', icon: Monitor },
};

const DENSITY_LABEL: Record<Density, string> = {
  normal: 'Normal',
  compact: 'Compacta',
};

function PreferenceGroup<T extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: ReactNode }>;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-1 p-0 text-caption font-medium text-fg-secondary">{legend}</legend>
      <Radio.Group
        optionType="button"
        buttonStyle="solid"
        value={value}
        options={options.map((option) => ({ value: option.value, label: option.label }))}
        onChange={(event) => onChange(event.target.value as T)}
      />
    </fieldset>
  );
}

/**
 * Internal visual lab (phase 0.5.1). It exercises the design tokens with native Ant Design
 * components. It is not the dashboard and holds no business data: every sample is fictitious.
 */
export function VisualLab() {
  const { preferences, resolvedAppearance, brand, setAppearance, setDensity, setBrand } =
    useTheme();

  return (
    <div className="flex flex-col gap-4">
      <Card title="Apariencia, densidad y perfil visual">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-x-6 gap-y-4">
            <PreferenceGroup
              legend="Tema"
              value={preferences.appearance}
              onChange={setAppearance}
              options={APPEARANCES.map((value) => {
                const { label, icon: Icon } = APPEARANCE_VIEW[value];
                return {
                  value,
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <Icon size={14} aria-hidden="true" className="hidden sm:block" />
                      {label}
                    </span>
                  ),
                };
              })}
            />
            <PreferenceGroup
              legend="Densidad"
              value={preferences.density}
              onChange={setDensity}
              options={DENSITIES.map((value) => ({ value, label: DENSITY_LABEL[value] }))}
            />
            <PreferenceGroup
              legend="Perfil visual"
              value={preferences.brand}
              onChange={setBrand}
              options={BRAND_IDS.map((id) => ({ value: id, label: BRANDS[id].displayName }))}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <span
              aria-hidden="true"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-control bg-accent text-body font-bold text-on-solid"
            >
              {brand.mark}
            </span>
            <p className="m-0 text-body text-fg-secondary" data-testid="appearance-summary">
              Perfil <strong className="text-fg">{brand.displayName}</strong> · tema pintado{' '}
              <strong className="text-fg">
                {resolvedAppearance === 'dark' ? 'oscuro' : 'claro'}
              </strong>{' '}
              · densidad{' '}
              <strong className="text-fg">
                {DENSITY_LABEL[preferences.density].toLowerCase()}
              </strong>
            </p>
          </div>

          <Alert
            type="info"
            showIcon
            title="Solo cambia el aspecto"
            description="El perfil visual no representa la empresa activa ni una autorización. El color y las iniciales son provisionales: no hay logos ni identidad oficial validados. La preferencia se guarda en una cookie con aspecto, densidad y perfil; no guarda sesión ni datos del negocio."
          />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <TypographySample />
        <ColorSample />
        <ButtonSample />
        <FormSample />
        <FeedbackSample />
        <OverlaySample />
      </div>

      <TableSample />
    </div>
  );
}
