import { AntdRegistry } from '@ant-design/nextjs-registry';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { AppProviders } from '@/providers/app-providers';
import { createThemeCss } from '@/theme/css-variables';
import { inter } from '@/theme/font';
import { parseStoredPreferences, PREFERENCES_COOKIE, resolveAppearance } from '@/theme/preferences';
import './globals.css';

export const metadata: Metadata = {
  title: 'ERP HT Semillas / Mahonega',
  description: 'Interfaz del ERP HT Semillas / Mahonega (fundaciones técnicas).',
  robots: { index: false, follow: false },
};

// Static CSS built from constants in src/theme (no user input). Computed once per server process.
const THEME_CSS = createThemeCss();

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Only the visual preferences travel in this cookie. Invalid values fall back to the defaults.
  const cookieStore = await cookies();
  const stored = parseStoredPreferences(cookieStore.get(PREFERENCES_COOKIE)?.value);
  const { appearance, density, brand } = stored.preferences;
  const resolved = resolveAppearance(appearance, stored.resolved);

  return (
    <html
      lang="es-AR"
      className={inter.variable}
      data-appearance={resolved}
      data-density={density}
      data-brand={brand}
    >
      <head>
        <style id="erp-theme" dangerouslySetInnerHTML={{ __html: THEME_CSS }} />
      </head>
      <body>
        {/* `layer` emits Ant Design styles into `@layer antd` (see globals.css). */}
        <AntdRegistry layer>
          <AppProviders
            initialPreferences={stored.preferences}
            initialResolvedAppearance={resolved}
          >
            {children}
          </AppProviders>
        </AntdRegistry>
      </body>
    </html>
  );
}
