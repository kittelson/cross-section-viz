import { LabelWithTooltip } from '@/components/LabelWithTooltip';
import { Field, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export function TextField({
  name,
  label,
  tooltip,
  value,
  invalid = false,
  error,
  onChange,
  onCommit,
  placeholder,
}: {
  name: string;
  label?: string;
  tooltip?: string;
  value: string;
  invalid?: boolean;
  error?: { message?: string };
  onChange: (value: string) => void;
  onCommit?: () => void;
  placeholder?: string;
}) {
  return (
    <Field data-invalid={invalid}>
      {label ? (
        <LabelWithTooltip htmlFor={name} label={label} tooltip={tooltip} />
      ) : null}
      <Input
        id={name}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onCommit}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && onCommit) {
            event.preventDefault();
            onCommit();
          }
        }}
        aria-invalid={invalid}
      />
      {invalid && <FieldError errors={[error]} />}
    </Field>
  );
}
