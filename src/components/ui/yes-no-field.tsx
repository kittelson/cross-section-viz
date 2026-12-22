import { RadioGroupField } from '@/components/ui/radio-group-field';

const yesNoOptions = [
  { label: 'Yes', value: 'yes' },
  { label: 'No', value: 'no' },
] as const;

export function YesNoField({
  name,
  label,
  tooltip,
  value,
  invalid = false,
  error,
  onChange,
  'aria-label': ariaLabel,
}: {
  name: string;
  label?: string;
  tooltip?: string;
  value?: boolean | null;
  invalid?: boolean;
  error?: { message?: string };
  onChange: (value: boolean) => void;
  'aria-label'?: string;
}) {
  return (
    <RadioGroupField
      name={name}
      label={label}
      tooltip={tooltip}
      value={value == null ? undefined : value ? 'yes' : 'no'}
      invalid={invalid}
      error={error}
      options={yesNoOptions}
      onChange={(nextValue) => onChange(nextValue === 'yes')}
      aria-label={ariaLabel}
    />
  );
}
