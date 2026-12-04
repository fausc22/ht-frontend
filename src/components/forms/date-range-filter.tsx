'use client';

import { DatePicker } from 'antd';
import { useId } from 'react';
import { formatCivilDateIso, parseCivilDate } from '@/lib/dates/civil-date';

export interface CivilDateRange {
  from: string | null;
  to: string | null;
}

export interface DateRangeFilterProps {
  value: CivilDateRange | null;
  onChange: (value: CivilDateRange | null) => void;
  allowClear?: boolean;
  disabledDate?: (civilDate: string) => boolean;
  disabled?: boolean;
  label?: string;
  ariaLabel?: string;
  id?: string;
  className?: string;
}

/**
 * Civil-date range filter built over Ant Design `DatePicker.RangePicker`.
 * Formats visibly as `DD/MM/YYYY` and emits civil `YYYY-MM-DD` strings without `toISOString()`.
 */
export function DateRangeFilter({
  value,
  onChange,
  allowClear = true,
  disabledDate,
  disabled = false,
  label,
  ariaLabel,
  id,
  className = '',
}: DateRangeFilterProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const pickerValue: [ReturnType<typeof parseCivilDate>, ReturnType<typeof parseCivilDate>] | null =
    value ? [parseCivilDate(value.from), parseCivilDate(value.to)] : null;

  return (
    <div className={`flex flex-col gap-1 ${className}`.trim()}>
      {label ? (
        <label htmlFor={inputId} className="text-caption font-medium text-fg-secondary">
          {label}
        </label>
      ) : null}

      <DatePicker.RangePicker
        id={inputId}
        value={pickerValue}
        format="DD/MM/YYYY"
        allowClear={allowClear}
        disabled={disabled}
        placeholder={['DD/MM/AAAA', 'DD/MM/AAAA']}
        aria-label={ariaLabel ?? label ?? 'Rango de fechas'}
        disabledDate={
          disabledDate
            ? (current) => {
                const iso = formatCivilDateIso(current);
                return iso ? disabledDate(iso) : false;
              }
            : undefined
        }
        onChange={(dates) => {
          if (!dates || (!dates[0] && !dates[1])) {
            onChange(null);
            return;
          }
          onChange({
            from: formatCivilDateIso(dates[0]),
            to: formatCivilDateIso(dates[1]),
          });
        }}
      />
    </div>
  );
}
