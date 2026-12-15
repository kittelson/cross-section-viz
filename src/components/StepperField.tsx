import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { IconMinus, IconPlus } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type StepperFieldProps = {
  label: string;
  value: string;
  description?: ReactNode;
  disabled?: boolean;
  decreaseLabel: string;
  increaseLabel: string;
  /** `precise` is true while Shift is held, for a finer step. */
  onStep: (grow: boolean, precise: boolean) => void;
  onCommit: (text: string) => void;
};

/**
 * A typed value with − and + buttons. Typing commits on Enter or blur; Esc
 * discards the edit. ↑/↓ in the field step like the buttons.
 */
export function StepperField({
  label,
  value,
  description,
  disabled,
  decreaseLabel,
  increaseLabel,
  onStep,
  onCommit,
}: StepperFieldProps) {
  const inputId = useId();
  const descriptionId = useId();
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    if (draft !== null && draft !== value) onCommit(draft);
    setDraft(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      commit();
    } else if (event.key === 'Escape' && draft !== null) {
      event.stopPropagation();
      setDraft(null);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      setDraft(null);
      onStep(event.key === 'ArrowUp', event.shiftKey);
    }
  }

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={inputId}>{label}</Label>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={decreaseLabel}
          disabled={disabled}
          onClick={(event) => onStep(false, event.shiftKey)}
        >
          <IconMinus />
        </Button>
        <Input
          id={inputId}
          data-panel-autofocus
          value={draft ?? value}
          disabled={disabled}
          aria-describedby={description ? descriptionId : undefined}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          className="text-center"
        />
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={increaseLabel}
          disabled={disabled}
          onClick={(event) => onStep(true, event.shiftKey)}
        >
          <IconPlus />
        </Button>
      </div>
      {description && (
        <p id={descriptionId} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}
