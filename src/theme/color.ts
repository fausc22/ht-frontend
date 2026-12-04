/**
 * Small color helpers: tints for derived states and the WCAG contrast ratio used by the tests.
 * Accepts `#rrggbb` and `rgb()/rgba()` strings.
 */

type Rgb = readonly [number, number, number];

interface Rgba {
  rgb: Rgb;
  alpha: number;
}

export function parseColor(value: string): Rgba {
  const hex = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (hex?.[1] !== undefined) {
    const n = parseInt(hex[1], 16);
    return { rgb: [(n >> 16) & 255, (n >> 8) & 255, n & 255], alpha: 1 };
  }
  const fn = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,/]+([\d.]+))?\s*\)$/i.exec(value.trim());
  if (fn?.[1] !== undefined && fn[2] !== undefined && fn[3] !== undefined) {
    return {
      rgb: [Number(fn[1]), Number(fn[2]), Number(fn[3])],
      alpha: fn[4] === undefined ? 1 : Number(fn[4]),
    };
  }
  throw new Error(`Unsupported color: ${value}`);
}

function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

/** Mixes `amount` (0-1) of `towards` into `base`. */
export function mix(base: string, towards: string, amount: number): string {
  const a = parseColor(base).rgb;
  const b = parseColor(towards).rgb;
  return toHex([
    a[0] + (b[0] - a[0]) * amount,
    a[1] + (b[1] - a[1]) * amount,
    a[2] + (b[2] - a[2]) * amount,
  ]);
}

/** `rgba()` string of `color` at the given opacity (0-1). */
export function withAlpha(color: string, alpha: number): string {
  const [r, g, b] = parseColor(color).rgb;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function channel(value: number): number {
  const s = value / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance([r, g, b]: Rgb): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * WCAG contrast ratio of `foreground` over `background`. A translucent foreground is blended
 * over the (opaque) background first, which is how the browser paints it.
 */
export function contrastRatio(foreground: string, background: string): number {
  const bg = parseColor(background).rgb;
  const fg = parseColor(foreground);
  const blended: Rgb = [
    fg.rgb[0] * fg.alpha + bg[0] * (1 - fg.alpha),
    fg.rgb[1] * fg.alpha + bg[1] * (1 - fg.alpha),
    fg.rgb[2] * fg.alpha + bg[2] * (1 - fg.alpha),
  ];
  const l1 = luminance(blended);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
