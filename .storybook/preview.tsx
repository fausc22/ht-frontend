import { StyleProvider } from '@ant-design/cssinjs';
import type { Decorator, Preview } from '@storybook/nextjs-vite';
import { createPreviewAnnotations } from 'msw-storybook-addon/preview';
import type {} from 'msw-storybook-addon/types';
import { useEffect, type ReactNode } from 'react';
import { AppProviders } from '../src/providers/app-providers';
import { createThemeCss } from '../src/theme/css-variables';
import { inter } from '../src/theme/font';
import { BREAKPOINTS } from '../src/theme/tokens';
import type { Appearance, BrandId, Density, ResolvedAppearance } from '../src/theme/types';
import '../src/app/globals.css';

// Inject the shared `--erp-*` CSS variables and self-hosted Inter font into the preview iframe
// document once, matching what `src/app/layout.tsx` does in Next.js (including for Ant Design
// portals rendered under `document.body`).
if (typeof document !== 'undefined') {
  document.documentElement.lang = 'es-AR';
  for (const token of (inter.variable ?? '').split(/\s+/).filter(Boolean)) {
    document.documentElement.classList.add(token);
  }
  if (!document.getElementById('erp-theme')) {
    const style = document.createElement('style');
    style.id = 'erp-theme';
    style.textContent = createThemeCss();
    document.head.append(style);
  }
}

const originalMatchMedia =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia.bind(window)
    : undefined;

let systemSchemeOverride: ResolvedAppearance | null = null;
let overrideOwner: symbol | null = null;

function installSystemSchemeOverride(scheme: ResolvedAppearance | null, owner: symbol) {
  if (typeof window === 'undefined' || !originalMatchMedia) return;
  overrideOwner = owner;
  systemSchemeOverride = scheme;

  if (scheme === null) {
    window.matchMedia = originalMatchMedia;
    return;
  }

  window.matchMedia = (query: string): MediaQueryList => {
    if (query.includes('prefers-color-scheme: dark')) {
      return {
        media: query,
        matches: systemSchemeOverride === 'dark',
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      } as unknown as MediaQueryList;
    }
    return originalMatchMedia(query);
  };
}

function SystemMediaScope({ owner, children }: { owner: symbol; children: ReactNode }) {
  useEffect(() => {
    return () => {
      if (overrideOwner === owner) {
        systemSchemeOverride = null;
        if (originalMatchMedia) window.matchMedia = originalMatchMedia;
      }
    };
  }, [owner]);

  return <>{children}</>;
}

const withTheme: Decorator = (Story, context) => {
  const appearance = (context.globals.appearance as Appearance | undefined) ?? 'light';
  const systemScheme = (context.globals.systemScheme as ResolvedAppearance | undefined) ?? 'light';
  const density = (context.globals.density as Density | undefined) ?? 'normal';
  const brand = (context.globals.brand as BrandId | undefined) ?? 'ht-semillas';
  const resolved: ResolvedAppearance = appearance === 'system' ? systemScheme : appearance;

  const owner = Symbol('storybook-system-scheme');
  installSystemSchemeOverride(appearance === 'system' ? systemScheme : null, owner);

  if (typeof document !== 'undefined') {
    document.documentElement.dataset.appearance = resolved;
    document.documentElement.dataset.density = density;
    document.documentElement.dataset.brand = brand;
  }

  const isDocs = context.viewMode === 'docs';
  const isFullscreen = context.parameters.layout === 'fullscreen';

  return (
    <SystemMediaScope owner={owner}>
      <StyleProvider layer>
        <AppProviders
          key={`${appearance}|${systemScheme}|${density}|${brand}`}
          persist={false}
          initialPreferences={{ appearance, density, brand }}
          initialResolvedAppearance={resolved}
        >
          {isDocs && !isFullscreen ? (
            <div className="rounded-control bg-canvas p-4 text-fg">
              <Story />
            </div>
          ) : (
            <Story />
          )}
        </AppProviders>
      </StyleProvider>
    </SystemMediaScope>
  );
};

// MSW runs isolated inside Storybook / story tests only; never registered in the Next.js app.
const mswAnnotations = createPreviewAnnotations(async () => {
  const { setupWorker } = await import('msw/browser');
  const worker = setupWorker();
  await worker.start({
    quiet: true,
    onUnhandledRequest: 'bypass',
  });
  return worker;
});

const VIEWPORTS = {
  mobileSm: {
    name: 'Teléfono pequeño (320 px)',
    styles: { width: '320px', height: '568px' },
    type: 'mobile' as const,
  },
  mobile: {
    name: `Teléfono habitual (${BREAKPOINTS.xs} px)`,
    styles: { width: `${BREAKPOINTS.xs}px`, height: '812px' },
    type: 'mobile' as const,
  },
  mobileLg: {
    name: 'Teléfono grande (430 px)',
    styles: { width: '430px', height: '932px' },
    type: 'mobile' as const,
  },
  tablet: {
    name: `Tablet (${BREAKPOINTS.md} px)`,
    styles: { width: `${BREAKPOINTS.md}px`, height: '1024px' },
    type: 'tablet' as const,
  },
  laptop: {
    name: `Notebook (${BREAKPOINTS.xl} px)`,
    styles: { width: `${BREAKPOINTS.xl}px`, height: '800px' },
    type: 'desktop' as const,
  },
  desktop: {
    name: `Escritorio (${BREAKPOINTS['2xl']} px)`,
    styles: { width: `${BREAKPOINTS['2xl']}px`, height: '900px' },
    type: 'desktop' as const,
  },
  wide: {
    name: `Monitor grande (${BREAKPOINTS['3xl']} px)`,
    styles: { width: `${BREAKPOINTS['3xl']}px`, height: '1080px' },
    type: 'desktop' as const,
  },
};

const preview: Preview = {
  globalTypes: {
    appearance: {
      description: 'Tema de color',
      toolbar: {
        title: 'Tema',
        icon: 'mirror',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Claro', icon: 'sun' },
          { value: 'dark', title: 'Oscuro', icon: 'moon' },
          { value: 'system', title: 'Sistema', icon: 'browser' },
        ],
      },
    },
    systemScheme: {
      description: 'Esquema simulado del sistema operativo (aplica cuando Tema = Sistema)',
      toolbar: {
        title: 'Sistema',
        icon: 'cpu',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'SO: Claro' },
          { value: 'dark', title: 'SO: Oscuro' },
        ],
      },
    },
    brand: {
      description: 'Perfil visual provisional (no representa empresa activa)',
      toolbar: {
        title: 'Perfil',
        icon: 'paintbrush',
        dynamicTitle: true,
        items: [
          { value: 'ht-semillas', title: 'HT Semillas' },
          { value: 'mahonega', title: 'Mahonega' },
        ],
      },
    },
    density: {
      description: 'Densidad visual de controles y tablas',
      toolbar: {
        title: 'Densidad',
        icon: 'component',
        dynamicTitle: true,
        items: [
          { value: 'normal', title: 'Normal' },
          { value: 'compact', title: 'Compacta' },
        ],
      },
    },
  },
  initialGlobals: {
    appearance: 'light',
    systemScheme: 'light',
    brand: 'ht-semillas',
    density: 'normal',
  },
  decorators: [withTheme],
  beforeEach: mswAnnotations.beforeEach,
  parameters: {
    nextjs: { appDirectory: true },
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: {
      options: VIEWPORTS,
    },
    a11y: {
      // Default to 'todo' so third-party Ant Design findings remain visible without failing CI.
      // Our own foundations, patterns and interaction stories override this to 'error'.
      test: 'todo',
      options: {
        runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
    },
    docs: {
      codePanel: true,
    },
  },
};

export default preview;
