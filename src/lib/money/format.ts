import Decimal from 'decimal.js';
import { isCanonicalMoneyString } from './parse';

const ExactDecimal = Decimal.clone({
  precision: 64,
  toExpPos: 64,
  toExpNeg: -64,
});

export type CurrencyCode = 'ARS' | 'USD' | (string & {});

export interface FormatMoneyOptions {
  /** Optional visual rounding/padding scale (`Decimal.ROUND_HALF_UP`). Preserves source scale when omitted. */
  fractionDigits?: number;
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  const normalized = currency.trim().toUpperCase();
  if (normalized === 'ARS') return '$';
  if (normalized === 'USD') return 'US$';
  return normalized;
}

function groupThousandsEsAr(integerDigits: string): string {
  return integerDigits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Formats a canonical monetary string into `es-AR` grouping without a currency symbol
 * (e.g. `"9007199254740993.25"` -> `"9.007.199.254.740.993,25"`).
 * Returns `null` if `value` is not a valid canonical string.
 */
export function formatMoneyPlain(value: string, options: FormatMoneyOptions = {}): string | null {
  if (!isCanonicalMoneyString(value)) return null;

  const { fractionDigits } = options;
  let working = value;

  if (fractionDigits !== undefined) {
    if (!Number.isInteger(fractionDigits) || fractionDigits < 0) {
      throw new RangeError('formatMoney: fractionDigits must be a non-negative integer.');
    }
    working = new ExactDecimal(value).toFixed(fractionDigits, ExactDecimal.ROUND_HALF_UP);
    // Avoid "-0.00" visual artifacts after rounding very small negative fractions.
    if (working.startsWith('-') && /^0(?:\.0+)?$/.test(working.slice(1))) {
      working = working.slice(1);
    }
  }

  const isNegative = working.startsWith('-');
  const unsigned = isNegative ? working.slice(1) : working;
  const [intPart = '0', decPart] = unsigned.split('.');
  const groupedInt = groupThousandsEsAr(intPart);
  const formattedUnsigned = decPart !== undefined ? `${groupedInt},${decPart}` : groupedInt;

  return isNegative ? `-${formattedUnsigned}` : formattedUnsigned;
}

/**
 * Formats a canonical monetary value with explicit currency presentation for `es-AR`
 * without using `Number`, `parseFloat`, or `Intl.NumberFormat`.
 */
export function formatMoney(
  value: string | null | undefined,
  currency: CurrencyCode,
  options: FormatMoneyOptions = {},
): string {
  if (value === null || value === undefined) {
    return 'Sin importe';
  }

  const plain = formatMoneyPlain(value, options);
  if (plain === null) {
    return 'Importe inválido';
  }

  const symbol = getCurrencySymbol(currency);
  if (plain.startsWith('-')) {
    return `-${symbol} ${plain.slice(1)}`;
  }
  return `${symbol} ${plain}`;
}
