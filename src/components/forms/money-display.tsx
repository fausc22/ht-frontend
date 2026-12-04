'use client';

import { formatMoney, type CurrencyCode } from '@/lib/money/format';

export interface MoneyDisplayProps {
  value: string | null | undefined;
  currency: CurrencyCode;
  fractionDigits?: number;
  align?: 'start' | 'end';
  className?: string;
}

/**
 * Read-only monetary presentation backed by string/Decimal formatting.
 * Distinguishes `null`/`undefined` ("Sin importe") from invalid strings ("Importe inválido").
 */
export function MoneyDisplay({
  value,
  currency,
  fractionDigits,
  align = 'start',
  className = '',
}: MoneyDisplayProps) {
  const formatted = formatMoney(value, currency, { fractionDigits });
  const isEmpty = value === null || value === undefined;
  const isInvalid = !isEmpty && formatted === 'Importe inválido';

  const toneClass = isInvalid ? 'text-error' : isEmpty ? 'text-fg-muted' : 'text-fg';
  const alignClass = align === 'end' ? 'block text-right' : '';

  return (
    <span className={`tabular-nums ${toneClass} ${alignClass} ${className}`.trim()}>
      {formatted}
    </span>
  );
}
