import { describe, expect, it } from 'vitest';
import { formatMoney, formatMoneyPlain } from '@/lib/money/format';
import {
  isCanonicalMoneyString,
  isIntermediateMoneyDraft,
  parseMoneyInput,
} from '@/lib/money/parse';

describe('money/parse', () => {
  it('validates canonical money strings and rejects non-canonical forms', () => {
    expect(isCanonicalMoneyString('0')).toBe(true);
    expect(isCanonicalMoneyString('0.00')).toBe(true);
    expect(isCanonicalMoneyString('10.50')).toBe(true);
    expect(isCanonicalMoneyString('-1234.5')).toBe(true);
    expect(isCanonicalMoneyString('9007199254740993.25')).toBe(true);

    expect(isCanonicalMoneyString('')).toBe(false);
    expect(isCanonicalMoneyString('-0')).toBe(false);
    expect(isCanonicalMoneyString('-0.00')).toBe(false);
    expect(isCanonicalMoneyString('1,234.50')).toBe(false);
    expect(isCanonicalMoneyString('01')).toBe(false);
    expect(isCanonicalMoneyString('.5')).toBe(false);
    expect(isCanonicalMoneyString('10.')).toBe(false);
    expect(isCanonicalMoneyString('1e5')).toBe(false);
  });

  it('implements the single paste/input policy without losing precision', () => {
    expect(parseMoneyInput('')).toEqual({ ok: true, value: null });
    expect(parseMoneyInput('   ')).toEqual({ ok: true, value: null });
    expect(parseMoneyInput('0')).toEqual({ ok: true, value: '0' });
    expect(parseMoneyInput('0,00')).toEqual({ ok: true, value: '0.00' });

    // Spaces and currency tokens ignored; comma is decimal and dots are thousands.
    expect(parseMoneyInput(' $ 1.234.567,89 ')).toEqual({ ok: true, value: '1234567.89' });
    expect(parseMoneyInput('US$ 9.007.199.254.740.993,25')).toEqual({
      ok: true,
      value: '9007199254740993.25',
    });

    // Multiple dots without comma are thousands separators.
    expect(parseMoneyInput('1.234.567')).toEqual({ ok: true, value: '1234567' });

    // Single dot with 1 or 2 digits is decimal; 3 digits is ambiguous; 4+ is invalid.
    expect(parseMoneyInput('10.5')).toEqual({ ok: true, value: '10.5' });
    expect(parseMoneyInput('10.50')).toEqual({ ok: true, value: '10.50' });
    expect(parseMoneyInput('1.234')).toMatchObject({ ok: false, reason: 'ambiguous' });
    expect(parseMoneyInput('10.000')).toMatchObject({ ok: false, reason: 'ambiguous' });
    expect(parseMoneyInput('1.2345')).toMatchObject({ ok: false, reason: 'invalid_format' });

    // Other invalid shapes.
    expect(parseMoneyInput('10abc')).toMatchObject({ ok: false, reason: 'invalid_format' });
    expect(parseMoneyInput('1,23,45')).toMatchObject({ ok: false, reason: 'invalid_format' });
    expect(parseMoneyInput('1.23,45')).toMatchObject({ ok: false, reason: 'invalid_format' });
  });

  it('enforces allowNegative, maxScale (no silent truncation), and ExactDecimal min/max', () => {
    expect(parseMoneyInput('-100,50')).toMatchObject({
      ok: false,
      reason: 'negative_not_allowed',
    });
    expect(parseMoneyInput('-$ 1.234,50', { allowNegative: true })).toEqual({
      ok: true,
      value: '-1234.50',
    });
    expect(parseMoneyInput('-0', { allowNegative: true })).toEqual({
      ok: true,
      value: '0',
    });

    expect(parseMoneyInput('10,123', { maxScale: 2 })).toMatchObject({
      ok: false,
      reason: 'scale_exceeded',
    });
    expect(parseMoneyInput('10,5', { maxScale: 2 })).toEqual({ ok: true, value: '10.5' });

    expect(parseMoneyInput('9007199254740992.00', { min: '9007199254740993.00' })).toMatchObject({
      ok: false,
      reason: 'below_min',
    });
    expect(parseMoneyInput('9007199254740994.00', { max: '9007199254740993.00' })).toMatchObject({
      ok: false,
      reason: 'above_max',
    });
    expect(
      parseMoneyInput('9007199254740993.25', {
        min: '9007199254740993.00',
        max: '9007199254740994.00',
      }),
    ).toEqual({ ok: true, value: '9007199254740993.25' });
  });

  it('recognizes safe intermediate typing drafts', () => {
    expect(isIntermediateMoneyDraft('', false)).toBe(true);
    expect(isIntermediateMoneyDraft('-', false)).toBe(false);
    expect(isIntermediateMoneyDraft('-', true)).toBe(true);
    expect(isIntermediateMoneyDraft('1,', true)).toBe(true);
    expect(isIntermediateMoneyDraft('1.234,', true)).toBe(true);
    expect(isIntermediateMoneyDraft('10abc', true)).toBe(false);
  });
});

describe('money/format', () => {
  it('formats null/undefined and invalid strings explicitly', () => {
    expect(formatMoney(null, 'ARS')).toBe('Sin importe');
    expect(formatMoney(undefined, 'USD')).toBe('Sin importe');
    expect(formatMoney('no-es-numero', 'ARS')).toBe('Importe inválido');
    expect(formatMoney('1,234.50', 'ARS')).toBe('Importe inválido');
  });

  it('formats es-AR with explicit currencies, preserved scale, and values above MAX_SAFE_INTEGER', () => {
    expect(formatMoney('0', 'ARS')).toBe('$ 0');
    expect(formatMoney('10.5', 'ARS')).toBe('$ 10,5');
    expect(formatMoney('10.50', 'ARS')).toBe('$ 10,50');
    expect(formatMoney('-1234.50', 'ARS')).toBe('-$ 1.234,50');
    expect(formatMoney('1234.50', 'USD')).toBe('US$ 1.234,50');
    expect(formatMoney('-1234.50', 'EUR')).toBe('-EUR 1.234,50');
    expect(formatMoney('9007199254740993.25', 'ARS')).toBe('$ 9.007.199.254.740.993,25');
    expect(formatMoneyPlain('9007199254740993.25')).toBe('9.007.199.254.740.993,25');
  });

  it('applies ROUND_HALF_UP visual rounding only when fractionDigits is specified', () => {
    const source = '10.505';
    expect(formatMoney(source, 'ARS', { fractionDigits: 2 })).toBe('$ 10,51');
    expect(formatMoney('-10.505', 'ARS', { fractionDigits: 2 })).toBe('-$ 10,51');
    expect(formatMoney('10', 'ARS', { fractionDigits: 2 })).toBe('$ 10,00');
    // Source string remains unchanged.
    expect(source).toBe('10.505');
  });
});
