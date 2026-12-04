'use client';

import { Input } from 'antd';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type CompositionEvent,
  type KeyboardEvent,
} from 'react';
import { formatMoneyPlain, getCurrencySymbol, type CurrencyCode } from '@/lib/money/format';
import { isCanonicalMoneyString, parseMoneyInput } from '@/lib/money/parse';

export interface MoneyInputProps {
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  onBlur?: () => void;
  maxScale?: number;
  allowNegative?: boolean;
  min?: string;
  max?: string;
  currency?: CurrencyCode;
  label?: string;
  ariaLabel?: string;
  id?: string;
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  error?: string;
  className?: string;
}

function toDisplayDraft(value: string | null | undefined): string {
  if (value === null || value === undefined || value === '') return '';
  return isCanonicalMoneyString(value) ? (formatMoneyPlain(value) ?? value) : value;
}

/**
 * Controlled monetary input using `Decimal.js` and string canonical values.
 * Avoids `Number`, `parseFloat`, and Ant Design `InputNumber` increment/rounding traps.
 */
export function MoneyInput({
  value,
  onChange,
  onBlur,
  maxScale,
  allowNegative = false,
  min,
  max,
  currency,
  label,
  ariaLabel,
  id,
  name,
  placeholder = '0,00',
  disabled = false,
  readOnly = false,
  required = false,
  error,
  className = '',
}: MoneyInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  const [draftText, setDraftText] = useState(() => toDisplayDraft(value));
  const [internalError, setInternalError] = useState<string | null>(null);
  const isComposingRef = useRef(false);
  const lastEmittedRef = useRef<string | null | undefined>(value);

  useEffect(() => {
    if (value !== lastEmittedRef.current) {
      lastEmittedRef.current = value;
      setDraftText(toDisplayDraft(value));
      setInternalError(null);
    }
  }, [value]);

  const parseOptions = { maxScale, allowNegative, min, max };

  const emitCanonical = (nextValue: string | null) => {
    lastEmittedRef.current = nextValue;
    onChange(nextValue);
  };

  const tryLiveEmit = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      setInternalError(null);
      emitCanonical(null);
      return;
    }
    if (trimmed === '0') {
      setInternalError(null);
      emitCanonical('0');
      return;
    }

    // Avoid committing ambiguous single-dot drafts mid-typing while user enters thousands like "1.234,50".
    const hasSingleDotWithoutComma =
      !trimmed.includes(',') && (trimmed.match(/\./g) ?? []).length === 1;
    if (hasSingleDotWithoutComma) return;

    const result = parseMoneyInput(trimmed, { maxScale, allowNegative });
    if (result.ok) {
      setInternalError(null);
      emitCanonical(result.value);
    }
  };

  const commitDraft = (raw: string, formatOnSuccess: boolean) => {
    const result = parseMoneyInput(raw, parseOptions);
    if (!result.ok) {
      setInternalError(result.message);
      // A previous canonical must not stay in the form while the visible text is invalid.
      if (lastEmittedRef.current !== null) {
        emitCanonical(null);
      }
      return false;
    }
    setInternalError(null);
    emitCanonical(result.value);
    if (formatOnSuccess) {
      setDraftText(toDisplayDraft(result.value));
    }
    return true;
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setDraftText(next);

    const nativeComposing =
      'isComposing' in event.nativeEvent && Boolean((event.nativeEvent as InputEvent).isComposing);
    if (isComposingRef.current || nativeComposing) {
      return;
    }

    if (internalError) {
      setInternalError(null);
    }
    tryLiveEmit(next);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    if (readOnly || disabled) return;
    const pasted = event.clipboardData?.getData('text');
    if (typeof pasted !== 'string') return;

    const inputEl = event.currentTarget;
    const start = inputEl.selectionStart ?? draftText.length;
    const end = inputEl.selectionEnd ?? draftText.length;
    const candidate = draftText.slice(0, start) + pasted + draftText.slice(end);

    const result = parseMoneyInput(candidate, parseOptions);
    if (!result.ok) {
      // Reject ambiguous/invalid pastes immediately without corrupting the canonical value.
      event.preventDefault();
      setInternalError(result.message);
      return;
    }

    event.preventDefault();
    const formatted = toDisplayDraft(result.value);
    setDraftText(formatted);
    setInternalError(null);
    emitCanonical(result.value);
  };

  const handleBlur = () => {
    commitDraft(draftText, true);
    onBlur?.();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    if (isComposingRef.current || event.nativeEvent.isComposing) return;
    // A valid parse still lets Enter submit the form. An invalid visible value must not:
    // preventDefault stops this keystroke from submitting the previous canonical amount.
    if (!commitDraft(draftText, false)) {
      event.preventDefault();
    }
  };

  const handleCompositionStart = () => {
    isComposingRef.current = true;
  };

  const handleCompositionEnd = (event: CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    tryLiveEmit(event.currentTarget.value);
  };

  const visibleError = internalError ?? error;
  const hasError = Boolean(visibleError);
  const currencyPrefix = currency ? getCurrencySymbol(currency) : undefined;

  return (
    <div className={`flex flex-col gap-1 ${className}`.trim()}>
      {label ? (
        <label htmlFor={inputId} className="text-caption font-medium text-fg-secondary">
          {label}
          {required ? (
            <span className="ml-0.5 text-error" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <Input
        id={inputId}
        name={name}
        value={draftText}
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        status={hasError ? 'error' : undefined}
        prefix={
          currencyPrefix ? (
            <span className="text-fg-secondary select-none">{currencyPrefix}</span>
          ) : undefined
        }
        aria-label={!label ? (ariaLabel ?? 'Importe') : ariaLabel}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        className="tabular-nums"
        onChange={handleChange}
        onPaste={handlePaste}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
      />

      {hasError ? (
        <p id={errorId} role="alert" className="m-0 text-caption text-error">
          {visibleError}
        </p>
      ) : null}
    </div>
  );
}
