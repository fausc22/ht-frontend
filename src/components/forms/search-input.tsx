'use client';

import { Input, type InputRef } from 'antd';
import { Search, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { CONTROL_HEIGHT } from '@/theme/tokens';

function useCoarsePointer(): boolean {
  const [coarse, setCoarse] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(pointer: coarse)');
    const update = () => setCoarse(query.matches);
    update();
    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', update);
      return () => query.removeEventListener('change', update);
    }
    query.addListener(update);
    return () => query.removeListener(update);
  }, []);

  return coarse;
}

type SearchLabelProps =
  { label: string; ariaLabel?: string } | { label?: string; ariaLabel: string };

export type SearchInputProps = SearchLabelProps & {
  value: string;
  onChange: (value: string) => void;
  onDebouncedChange?: (value: string) => void;
  delay?: number;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
};

/**
 * Controlled search input with configurable debounce, IME composition guard,
 * immediate Enter submission, duplicate-emission suppression, a 24 px clear button on fine
 * pointers (44 px on coarse pointers) and timer cleanup on unmount.
 */
export function SearchInput({
  value,
  onChange,
  onDebouncedChange,
  delay = 300,
  label,
  ariaLabel,
  placeholder = 'Buscar…',
  disabled = false,
  id,
  className = '',
}: SearchInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const coarsePointer = useCoarsePointer();
  const touchTarget = `${CONTROL_HEIGHT.touch.md}px`;

  const inputRef = useRef<InputRef>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isComposingRef = useRef(false);
  const lastEmittedRef = useRef(value);
  const onDebouncedRef = useRef(onDebouncedChange);

  useEffect(() => {
    onDebouncedRef.current = onDebouncedChange;
  }, [onDebouncedChange]);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && !label && !ariaLabel) {
      console.warn('SearchInput requires either `label` or `ariaLabel` for accessibility.');
    }
  }, [ariaLabel, label]);

  const clearPendingTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearPendingTimer(), []);

  const emitIfChanged = (nextValue: string) => {
    if (nextValue === lastEmittedRef.current) return;
    lastEmittedRef.current = nextValue;
    onDebouncedRef.current?.(nextValue);
  };

  const scheduleDebounced = (nextValue: string) => {
    clearPendingTimer();
    if (nextValue === lastEmittedRef.current) return;
    if (delay <= 0) {
      emitIfChanged(nextValue);
      return;
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      emitIfChanged(nextValue);
    }, delay);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    onChange(nextValue);

    const nativeComposing =
      'isComposing' in event.nativeEvent && Boolean((event.nativeEvent as InputEvent).isComposing);
    if (isComposingRef.current || nativeComposing) {
      return;
    }

    scheduleDebounced(nextValue);
  };

  const handleClear = () => {
    clearPendingTimer();
    onChange('');
    emitIfChanged('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    if (isComposingRef.current || event.nativeEvent.isComposing) return;
    clearPendingTimer();
    emitIfChanged(value);
  };

  const handleCompositionStart = () => {
    isComposingRef.current = true;
    clearPendingTimer();
  };

  const handleCompositionEnd = (event: React.CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    scheduleDebounced(event.currentTarget.value);
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`.trim()}>
      {label ? (
        <label htmlFor={inputId} className="text-caption font-medium text-fg-secondary">
          {label}
        </label>
      ) : null}
      <Input
        ref={inputRef}
        id={inputId}
        type="text"
        role="searchbox"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        prefix={<Search size={16} aria-hidden="true" className="text-fg-muted" />}
        suffix={
          value && !disabled ? (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={handleClear}
              style={coarsePointer ? { minWidth: touchTarget, minHeight: touchTarget } : undefined}
              className={`inline-flex cursor-pointer items-center justify-center rounded-control border-0 bg-transparent p-0 text-fg-muted transition-colors hover:text-fg ${
                coarsePointer ? 'h-11 w-11' : 'h-6 w-6'
              }`}
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : (
            <span className="inline-block h-6 w-6" aria-hidden="true" />
          )
        }
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
      />
    </div>
  );
}
