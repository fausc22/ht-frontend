import type { BrandId, BrandProfile } from './types';

/**
 * Provisional visual profiles. The colors and the text marks are placeholders until the real
 * brand assets are validated; there are no official logos in this repository.
 */
export const BRANDS = {
  'ht-semillas': {
    id: 'ht-semillas',
    displayName: 'HT Semillas',
    mark: 'HT',
    accent: { light: '#39764F', dark: '#75B68B' },
    provisional: true,
  },
  mahonega: {
    id: 'mahonega',
    displayName: 'Mahonega',
    mark: 'MH',
    accent: { light: '#87633F', dark: '#C7A57C' },
    provisional: true,
  },
} as const satisfies Record<BrandId, BrandProfile>;

export function getBrand(id: BrandId): BrandProfile {
  return BRANDS[id];
}
