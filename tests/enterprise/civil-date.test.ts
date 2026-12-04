import { describe, expect, it } from 'vitest';
import {
  formatCivilDateDisplay,
  formatCivilDateIso,
  isValidCivilDate,
  parseCivilDate,
  parseCivilDateDisplay,
} from '@/lib/dates/civil-date';

describe('dates/civil-date', () => {
  it('parses and formats civil YYYY-MM-DD dates without timezone day-shift', () => {
    const samples = ['2026-01-01', '2026-03-15', '2024-02-29', '2026-12-31'];

    for (const iso of samples) {
      const parsed = parseCivilDate(iso);
      expect(parsed).not.toBeNull();
      expect(formatCivilDateIso(parsed)).toBe(iso);

      const display = formatCivilDateDisplay(iso);
      expect(parseCivilDateDisplay(display)).toBe(iso);
    }

    expect(formatCivilDateDisplay('2026-03-05')).toBe('05/03/2026');
    expect(parseCivilDateDisplay('05/03/2026')).toBe('2026-03-05');
  });

  it('rejects impossible calendar dates and malformed strings', () => {
    expect(isValidCivilDate('2026-02-30')).toBe(false);
    expect(isValidCivilDate('2025-02-29')).toBe(false);
    expect(isValidCivilDate('2026-13-01')).toBe(false);
    expect(isValidCivilDate('2026-3-5')).toBe(false);
    expect(isValidCivilDate('2026-03-05T00:00:00.000Z')).toBe(false);
    expect(parseCivilDateDisplay('31/02/2026')).toBeNull();
    expect(formatCivilDateDisplay(null)).toBe('');
  });
});
