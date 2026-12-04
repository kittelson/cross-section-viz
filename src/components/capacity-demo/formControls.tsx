import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export const compactInputClassName =
  'h-7 rounded-none px-1.5 text-xs tabular-nums md:text-xs';

export function OptionalCue({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'text-[10px] font-medium tracking-wide text-muted-foreground uppercase',
        className,
      )}
    >
      Optional
    </span>
  );
}

export function OptionalPill() {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
      Optional
    </span>
  );
}

export function CalculatedValue({
  value,
  className,
}: {
  value: string | number | null | undefined;
  className?: string;
}) {
  const display =
    value == null || value === ''
      ? '—'
      : typeof value === 'number'
        ? Number.isInteger(value)
          ? String(value)
          : value.toFixed(3).replace(/\.?0+$/, '')
        : value;

  return (
    <span
      className={cn(
        'inline-flex h-7 min-w-12 items-center px-1.5 text-xs text-foreground tabular-nums',
        className,
      )}
    >
      {display}
    </span>
  );
}

export function CompactNumberInput({
  name,
  value,
  invalid,
  min,
  max,
  step,
  inputMode = 'numeric',
  disabled,
  placeholder,
  'aria-label': ariaLabel,
  onChange,
  onBlur,
}: {
  name: string;
  value: number | null | undefined;
  invalid?: boolean;
  min?: number;
  max?: number;
  step?: number | string;
  inputMode?: 'numeric' | 'decimal';
  disabled?: boolean;
  placeholder?: string;
  'aria-label': string;
  onChange: (value: number | null) => void;
  onBlur?: () => void;
}) {
  return (
    <Input
      id={name}
      name={name}
      type="number"
      inputMode={inputMode}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      placeholder={placeholder}
      aria-label={ariaLabel}
      aria-invalid={invalid}
      className={compactInputClassName}
      value={value ?? ''}
      onChange={(event) => {
        const next = event.target.value;
        if (next === '') {
          onChange(null);
          return;
        }
        const parsed = Number(next);
        if (Number.isFinite(parsed)) {
          onChange(parsed);
        }
      }}
      onBlur={onBlur}
    />
  );
}

export function CompactTextInput({
  name,
  value,
  invalid,
  'aria-label': ariaLabel,
  onChange,
}: {
  name: string;
  value: string;
  invalid?: boolean;
  'aria-label': string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      id={name}
      name={name}
      type="text"
      aria-label={ariaLabel}
      aria-invalid={invalid}
      className={compactInputClassName}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function CompactSelect({
  name,
  value,
  options,
  placeholder,
  invalid,
  'aria-label': ariaLabel,
  onValueChange,
}: {
  name: string;
  value: string;
  options: readonly { value: string; label: string }[];
  placeholder?: string;
  invalid?: boolean;
  'aria-label': string;
  onValueChange: (value: string) => void;
}) {
  return (
    <Select
      value={value || undefined}
      onValueChange={onValueChange}
      label={ariaLabel}
    >
      <SelectTrigger
        id={name}
        aria-invalid={invalid}
        className="h-7 w-full rounded-none px-1.5 text-xs"
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
