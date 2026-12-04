import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';

// The backend sends DECIMAL and BIGINT as JSON strings. Decimal.js is the only
// way to do auxiliary arithmetic on them; `Number` must never touch money.
describe('decimal strings from the backend', () => {
  it('adds exactly where Number loses precision', () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    expect(new Decimal('0.10').plus('0.20').toString()).toBe('0.3');
  });

  it('keeps a BIGINT above Number.MAX_SAFE_INTEGER intact', () => {
    const id = '9007199254740993';

    expect(Number(id).toString()).not.toBe(id);
    expect(new Decimal(id).toFixed(0)).toBe(id);
  });

  it('keeps trailing zeros when formatting to a fixed scale', () => {
    expect(new Decimal('10.5').toFixed(2)).toBe('10.50');
  });
});
