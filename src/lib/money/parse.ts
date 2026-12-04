import Decimal from 'decimal.js';

/**
 * Isolated Decimal constructor with high precision and suppressed scientific notation so
 * comparisons against `min`/`max` never lose digits above `Number.MAX_SAFE_INTEGER`.
 */
const ExactDecimal = Decimal.clone({
  precision: 64,
  toExpPos: 64,
  toExpNeg: -64,
});

export type MoneyParseFailureReason =
  | 'invalid_format'
  | 'ambiguous'
  | 'negative_not_allowed'
  | 'scale_exceeded'
  | 'below_min'
  | 'above_max';

export type MoneyParseResult =
  | { ok: true; value: string | null }
  | { ok: false; reason: MoneyParseFailureReason; message: string };

export interface ParseMoneyOptions {
  /** Maximum decimal places allowed. Omit for unrestricted scale. */
  maxScale?: number;
  /** Whether negative values are accepted. Defaults to `false`. */
  allowNegative?: boolean;
  /** Inclusive lower bound as canonical decimal string. */
  min?: string;
  /** Inclusive upper bound as canonical decimal string. */
  max?: string;
}

const CANONICAL_RE = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;
const CURRENCY_TOKEN_RE =
  /^(?:US\$|U\$S|ARS|USD|EUR|BRL|UYU|\$|€|£)+|(?:US\$|U\$S|ARS|USD|EUR|BRL|UYU|\$|€|£)+$/gi;

/**
 * Checks whether a value already conforms to the canonical monetary string format
 * (`null` excluded, no thousands separators, optional leading `-`, dot decimal).
 * Rejects `"-0"` and `"-0.00"`.
 */
export function isCanonicalMoneyString(value: string): boolean {
  if (!CANONICAL_RE.test(value)) return false;
  if (value.startsWith('-') && /^0(?:\.0+)?$/.test(value.slice(1))) return false;
  return true;
}

function stripCurrencyAndWhitespace(raw: string): string {
  // Remove all whitespace (including non-breaking spaces) first so tokens like "$ 1.234" collapse cleanly.
  let cleaned = raw.replace(/\s+/g, '');
  if (!cleaned) return '';

  // Handle sign placed either before or after a leading currency prefix (e.g. "-$100" or "$-100").
  let sign = '';
  if (cleaned.startsWith('-')) {
    sign = '-';
    cleaned = cleaned.slice(1);
  }
  cleaned = cleaned.replace(CURRENCY_TOKEN_RE, '');
  if (!sign && cleaned.startsWith('-')) {
    sign = '-';
    cleaned = cleaned.slice(1);
  }
  cleaned = cleaned.replace(CURRENCY_TOKEN_RE, '');
  return `${sign}${cleaned}`;
}

/**
 * Returns true when `raw` is an acceptable transient typing state in `MoneyInput`
 * (e.g. `""`, `"-"`, `"1,"`, `"1.234,"`, `"10."`), without containing unexpected characters.
 */
export function isIntermediateMoneyDraft(raw: string, allowNegative = false): boolean {
  const compact = raw.replace(/\s+/g, '');
  if (compact === '') return true;

  let body = compact;
  if (body.startsWith('-')) {
    if (!allowNegative) return false;
    body = body.slice(1);
  }
  if (body.includes('-')) return false;
  if (body === '') return true;
  if (!/^[\d.,]+$/.test(body)) return false;

  const commaCount = (body.match(/,/g) ?? []).length;
  if (commaCount > 1) return false;

  if (commaCount === 1) {
    const [intPart = '', decPart = ''] = body.split(',');
    if (intPart === '' && decPart === '') return false;
    if (intPart.includes('..') || intPart.startsWith('.')) return false;
    if (decPart.includes('.')) return false;
    return true;
  }

  return !body.includes('..') && !body.startsWith('.');
}

/**
 * Parses user input or pasted text into a canonical decimal string (`"1234.50"`, `"0"`, `null`).
 *
 * Single paste/input policy:
 * - Spaces and currency symbols are ignored.
 * - If a comma is present, comma is the decimal separator and dots are thousands separators.
 * - Multiple dots without comma are thousands separators (`1.234.567` -> `1234567`).
 * - A single dot with 1 or 2 trailing digits is decimal (`10.5`, `10.50`).
 * - A single dot with exactly 3 trailing digits (`1.234`) is ambiguous and rejected.
 * - Everything else is invalid.
 */
export function parseMoneyInput(raw: string, options: ParseMoneyOptions = {}): MoneyParseResult {
  const { maxScale, allowNegative = false, min, max } = options;
  const cleaned = stripCurrencyAndWhitespace(raw);

  if (cleaned === '') {
    return { ok: true, value: null };
  }

  let isNegative = false;
  let body = cleaned;
  if (body.startsWith('-')) {
    isNegative = true;
    body = body.slice(1);
  }

  if (body === '' || body.includes('-') || !/^[\d.,]+$/.test(body)) {
    return {
      ok: false,
      reason: 'invalid_format',
      message: 'Ingresá un importe numérico válido.',
    };
  }

  const commaCount = (body.match(/,/g) ?? []).length;
  if (commaCount > 1) {
    return {
      ok: false,
      reason: 'invalid_format',
      message: 'Ingresá como máximo una coma decimal.',
    };
  }

  let intDigits = '';
  let decDigits = '';

  if (commaCount === 1) {
    const [intRaw = '', decRaw = ''] = body.split(',');
    if (intRaw === '' || decRaw === '' || !/^\d+$/.test(decRaw)) {
      return {
        ok: false,
        reason: 'invalid_format',
        message: 'Completá la parte entera y decimal del importe.',
      };
    }
    if (intRaw.includes('.')) {
      if (!/^\d{1,3}(?:\.\d{3})+$/.test(intRaw)) {
        return {
          ok: false,
          reason: 'invalid_format',
          message: 'Los separadores de miles deben agrupar de a tres dígitos.',
        };
      }
      intDigits = intRaw.replaceAll('.', '');
    } else if (/^\d+$/.test(intRaw)) {
      intDigits = intRaw;
    } else {
      return {
        ok: false,
        reason: 'invalid_format',
        message: 'Ingresá un importe numérico válido.',
      };
    }
    decDigits = decRaw;
  } else if (body.includes('.')) {
    const dotCount = (body.match(/\./g) ?? []).length;
    if (dotCount > 1) {
      if (!/^\d{1,3}(?:\.\d{3}){2,}$/.test(body)) {
        return {
          ok: false,
          reason: 'invalid_format',
          message: 'Los separadores de miles deben agrupar de a tres dígitos.',
        };
      }
      intDigits = body.replaceAll('.', '');
    } else {
      const [intRaw = '', afterDot = ''] = body.split('.');
      if (!/^\d+$/.test(intRaw) || !/^\d+$/.test(afterDot)) {
        return {
          ok: false,
          reason: 'invalid_format',
          message: 'Ingresá un importe numérico válido.',
        };
      }
      if (afterDot.length === 3) {
        return {
          ok: false,
          reason: 'ambiguous',
          message:
            'El valor es ambiguo (un punto seguido de tres dígitos). Usá coma para decimales o puntos completos para miles.',
        };
      }
      if (afterDot.length === 1 || afterDot.length === 2) {
        intDigits = intRaw;
        decDigits = afterDot;
      } else {
        return {
          ok: false,
          reason: 'invalid_format',
          message: 'Para más de dos decimales usá coma como separador decimal.',
        };
      }
    }
  } else {
    if (!/^\d+$/.test(body)) {
      return {
        ok: false,
        reason: 'invalid_format',
        message: 'Ingresá un importe numérico válido.',
      };
    }
    intDigits = body;
  }

  const normalizedInt = intDigits.replace(/^0+(?=\d)/, '') || '0';
  const unsigned = decDigits ? `${normalizedInt}.${decDigits}` : normalizedInt;
  const isZero = /^0(?:\.0+)?$/.test(unsigned);

  if (isNegative && !isZero && !allowNegative) {
    return {
      ok: false,
      reason: 'negative_not_allowed',
      message: 'No se permiten importes negativos.',
    };
  }

  if (maxScale !== undefined && decDigits.length > maxScale) {
    return {
      ok: false,
      reason: 'scale_exceeded',
      message:
        maxScale === 0
          ? 'Este importe no admite decimales.'
          : `Admite como máximo ${maxScale} decimal${maxScale === 1 ? '' : 'es'}.`,
    };
  }

  const canonical = isNegative && !isZero ? `-${unsigned}` : unsigned;
  const numericValue = new ExactDecimal(canonical);

  if (min !== undefined && isCanonicalMoneyString(min)) {
    if (numericValue.lessThan(new ExactDecimal(min))) {
      return {
        ok: false,
        reason: 'below_min',
        message: `El importe debe ser mayor o igual a ${min.replace('.', ',')}.`,
      };
    }
  }

  if (max !== undefined && isCanonicalMoneyString(max)) {
    if (numericValue.greaterThan(new ExactDecimal(max))) {
      return {
        ok: false,
        reason: 'above_max',
        message: `El importe debe ser menor o igual a ${max.replace('.', ',')}.`,
      };
    }
  }

  return { ok: true, value: canonical };
}
