import dayjs, { type Dayjs } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

const CIVIL_ISO_FORMAT = 'YYYY-MM-DD';
const CIVIL_DISPLAY_FORMAT = 'DD/MM/YYYY';

/**
 * Strictly parses a calendar civil date (`YYYY-MM-DD`) without timezone shifts.
 * Never uses `Date.toISOString()`.
 */
export function parseCivilDate(value: string | null | undefined): Dayjs | null {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const parsed = dayjs(trimmed, CIVIL_ISO_FORMAT, true);
  return parsed.isValid() ? parsed : null;
}

/**
 * Formats a Dayjs calendar instance into a civil `YYYY-MM-DD` string.
 */
export function formatCivilDateIso(date: Dayjs | null | undefined): string | null {
  if (!date || !date.isValid()) return null;
  return date.format(CIVIL_ISO_FORMAT);
}

/**
 * Formats a civil `YYYY-MM-DD` string for display as `DD/MM/YYYY`.
 */
export function formatCivilDateDisplay(value: string | null | undefined): string {
  const parsed = parseCivilDate(value);
  return parsed ? parsed.format(CIVIL_DISPLAY_FORMAT) : '';
}

/**
 * Strictly parses a `DD/MM/YYYY` user display string into a civil `YYYY-MM-DD` string.
 */
export function parseCivilDateDisplay(display: string | null | undefined): string | null {
  if (!display || typeof display !== 'string') return null;
  const trimmed = display.trim();
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) return null;
  const parsed = dayjs(trimmed, CIVIL_DISPLAY_FORMAT, true);
  return parsed.isValid() ? parsed.format(CIVIL_ISO_FORMAT) : null;
}

export function isValidCivilDate(value: string): boolean {
  return parseCivilDate(value) !== null;
}
