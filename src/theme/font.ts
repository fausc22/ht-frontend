import localFont from 'next/font/local';

/**
 * Self-hosted Inter (SIL OFL 1.1) from `@fontsource-variable/inter`. No Google Fonts requests at
 * build time or runtime; only the Latin subset (Spanish) is shipped.
 *
 * `next/font` requires literal options: `variable` must equal `FONT_VARIABLE` in `./tokens.ts`
 * (`tests/theme-tokens.test.ts` enforces it). Declared once here so Next.js and Storybook share
 * the exact same font setup.
 */
export const inter = localFont({
  src: '../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  variable: '--font-inter',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
});
