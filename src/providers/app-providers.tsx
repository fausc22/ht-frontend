'use client';

import { App, ConfigProvider } from 'antd';
import esES from 'antd/locale/es_ES';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { createAntdTheme } from '@/theme/create-theme';
import type { ResolvedAppearance, UiPreferences } from '@/theme/types';
import { createQueryClient } from './query-client';
import { ThemeProvider, useTheme } from './theme-provider';

// Ant Design has no es-AR locale: es_ES is the closest one. Day.js uses `es`.
dayjs.locale('es');

function AntdConfig({ children }: { children: ReactNode }) {
  const { resolvedAppearance, preferences, reducedMotion } = useTheme();
  const theme = createAntdTheme({
    appearance: resolvedAppearance,
    density: preferences.density,
    brand: preferences.brand,
    reducedMotion,
  });

  return (
    <ConfigProvider locale={esES} theme={theme}>
      <App>{children}</App>
    </ConfigProvider>
  );
}

interface AppProvidersProps {
  children: ReactNode;
  /** Validated visual preferences read on the server. Defaults apply when omitted. */
  initialPreferences?: UiPreferences;
  /** The scheme the server painted. */
  initialResolvedAppearance?: ResolvedAppearance;
  /** Forwarded to `ThemeProvider`. Set to `false` in isolated previews like Storybook. */
  persist?: boolean;
}

export function AppProviders({
  children,
  initialPreferences,
  initialResolvedAppearance,
  persist = true,
}: AppProvidersProps) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        initialPreferences={initialPreferences}
        initialResolvedAppearance={initialResolvedAppearance}
        persist={persist}
      >
        <AntdConfig>{children}</AntdConfig>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
