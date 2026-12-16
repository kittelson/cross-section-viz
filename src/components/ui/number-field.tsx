import { useEffect, useState, type ReactNode } from 'react';
import { LabelWithTooltip } from '@/components/LabelWithTooltip';
import { Field, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

function toDraft(value: number | null | undefined) {
  return value == null || Number.isNaN(value) ? '' : String(value);
}

export function NumberField({
  name,
  label,
  tooltip,
  value,
  invalid = false,
  error,
  onChange,
  onBlur,
  onCommit,
  parse,
  committedValue,
  min = 0,
  max,
  step,
  inputMode = 'numeric',
  placeholder,
  startAdornment,
  endAdornment,
  'aria-label': ariaLabel,
}: {
  name: string;
  label?: string;
  tooltip?: string;
  value?: number | null;
  invalid?: boolean;
  error?: { message?: string };
  onChange: (value: number | null) => void;
  onBlur?: () => void;
  onCommit?: () => void;
  parse?: (text: string) => number;
  committedValue?: number | null;
  min?: number;
  max?: number;
  step?: number | string;
  inputMode?: 'numeric' | 'decimal';
  placeholder?: string;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  'aria-label'?: string;
}) {
  const [draft, setDraft] = useState(() => toDraft(value));

  function readDraft(text: string) {
    return parse ? parse(text) : Number(text);
  }

  useEffect(() => {
    setDraft((current) => {
      if (value == null || Number.isNaN(value)) {
        return current !== '' && Number.isFinite(readDraft(current))
          ? ''
          : current;
      }
      return readDraft(current) !== value ? String(value) : current;
    });
  }, [value]);

  return (
    <Field data-invalid={invalid}>
      {label ? (
        <LabelWithTooltip htmlFor={name} label={label} tooltip={tooltip} />
      ) : null}
      <Input
        id={name}
        type={parse ? 'text' : 'number'}
        inputMode={inputMode}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        startAdornment={startAdornment}
        endAdornment={endAdornment}
        value={draft}
        onChange={(event) => {
          const nextDraft = event.target.value;
          setDraft(nextDraft);
          if (nextDraft === '') {
            // Use null, not undefined — RHF treats undefined as "reset to defaultValues".
            onChange(null);
            return;
          }
          const parsed = readDraft(nextDraft);
          if (Number.isFinite(parsed)) {
            onChange(parsed);
          }
        }}
        onBlur={() => {
          onBlur?.();
          onCommit?.();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && onCommit) {
            event.preventDefault();
            onCommit();
          }
          if (event.key === 'Escape' && committedValue !== undefined) {
            event.preventDefault();
            setDraft(toDraft(committedValue));
            onChange(committedValue);
          }
        }}
        aria-invalid={invalid}
        aria-label={ariaLabel}
      />
      {invalid && <FieldError errors={[error]} />}
    </Field>
  );
}
