import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  // Pre-bundle browser story dependencies so Vite never re-optimizes mid-run and reloads iframes.
  optimizeDeps: {
    include: [
      '@ant-design/cssinjs',
      '@hookform/resolvers/zod',
      '@tanstack/react-query',
      'antd',
      'antd/locale/es_ES',
      'dayjs',
      'dayjs/locale/es',
      'dayjs/plugin/customParseFormat',
      'decimal.js',
      'lucide-react',
      'msw',
      'msw/browser',
      'openapi-fetch',
      'react-hook-form',
      'zod',
    ],
  },
  plugins: [storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') })],
  test: {
    name: 'storybook',
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
