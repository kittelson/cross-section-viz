import { useRef, useState } from 'react';
import {
  Controller,
  type Control,
  type UseFormSetValue,
} from 'react-hook-form';
import {
  capacityDemoDirections,
  capacityDemoHours,
  capacityDemoMovements,
  formatCapacityDemoHour,
  parseTurningMovementPaste,
  type CapacityDemoFormValues,
} from '@/capacityDemo';
import { CompactNumberInput } from '@/components/capacity-demo/formControls';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const directionLabels = {
  northbound: 'Northbound',
  southbound: 'Southbound',
  eastbound: 'Eastbound',
  westbound: 'Westbound',
} as const;

const movementLabels = {
  left: 'Left',
  thru: 'Thru',
  right: 'Right',
} as const;

export function TurningMovementTable({
  control,
  setValue,
  name,
}: {
  control: Control<CapacityDemoFormValues>;
  setValue: UseFormSetValue<CapacityDemoFormValues>;
  name: 'existingVolume' | 'proposedVolume';
}) {
  const tableRef = useRef<HTMLDivElement>(null);
  const [pasteMessage, setPasteMessage] = useState<string | null>(null);
  const [pasteError, setPasteError] = useState<string | null>(null);

  function applyPaste(text: string) {
    const result = parseTurningMovementPaste(text);
    if (!result.ok) {
      setPasteMessage(null);
      setPasteError(result.error);
      return;
    }

    setValue(name, result.rows, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    setPasteError(null);
    setPasteMessage('Pasted 24×12 turning movement values into the grid.');
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      applyPaste(text);
    } catch {
      setPasteMessage(null);
      setPasteError(
        'Could not read the clipboard. Click a cell in the grid and paste with Ctrl+V / ⌘V instead.',
      );
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={pasteFromClipboard}
        >
          Paste 24×12 grid
        </Button>
        <p className="text-xs text-muted-foreground">
          Copy 24 rows × 12 columns from Excel/CSV (optional hour column or
          header row), then paste here or into the grid.
        </p>
      </div>
      {pasteMessage ? (
        <p className="text-sm text-emerald-700" role="status">
          {pasteMessage}
        </p>
      ) : null}
      {pasteError ? (
        <p className="text-sm text-destructive" role="alert">
          {pasteError}
        </p>
      ) : null}

      <div
        ref={tableRef}
        className="overflow-x-auto rounded-md border"
        onPaste={(event) => {
          const text = event.clipboardData.getData('text/plain');
          if (!text.includes('\t') && !text.includes('\n')) {
            return;
          }
          event.preventDefault();
          applyPaste(text);
        }}
      >
        <table className="w-full min-w-[72rem] border-collapse text-xs">
          <thead>
            <tr className="border-b bg-muted/50">
              <th
                rowSpan={2}
                className="border-r px-2 py-1.5 text-left font-medium"
              >
                Hour
              </th>
              {capacityDemoDirections.map((direction, index) => (
                <th
                  key={direction}
                  colSpan={3}
                  className={cn(
                    'px-2 py-1.5 text-center font-medium',
                    index < capacityDemoDirections.length - 1 && 'border-r',
                  )}
                >
                  {directionLabels[direction]}
                </th>
              ))}
            </tr>
            <tr className="border-b bg-muted/30">
              {capacityDemoDirections.flatMap((direction, directionIndex) =>
                capacityDemoMovements.map((movement, movementIndex) => (
                  <th
                    key={`${direction}-${movement}`}
                    className={cn(
                      'px-1 py-1 font-medium',
                      (directionIndex < capacityDemoDirections.length - 1 ||
                        movementIndex < capacityDemoMovements.length - 1) &&
                        'border-r',
                    )}
                  >
                    {movementLabels[movement]}
                  </th>
                )),
              )}
            </tr>
          </thead>
          <tbody>
            {capacityDemoHours.map((hour) => (
              <tr key={hour} className="border-b last:border-b-0">
                <td className="border-r px-2 py-1 font-medium tabular-nums">
                  {formatCapacityDemoHour(hour)}
                </td>
                {capacityDemoDirections.flatMap((direction, directionIndex) =>
                  capacityDemoMovements.map((movement, movementIndex) => (
                    <td
                      key={`${direction}-${movement}`}
                      className={cn(
                        'px-1 py-0.5',
                        (directionIndex < capacityDemoDirections.length - 1 ||
                          movementIndex < capacityDemoMovements.length - 1) &&
                          'border-r',
                      )}
                    >
                      <Controller
                        name={`${name}.${hour}.${direction}.${movement}`}
                        control={control}
                        render={({ field, fieldState }) => (
                          <CompactNumberInput
                            name={field.name}
                            value={field.value}
                            invalid={fieldState.invalid}
                            aria-label={`${formatCapacityDemoHour(hour)} ${directionLabels[direction]} ${movementLabels[movement]}`}
                            min={0}
                            max={100000}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                          />
                        )}
                      />
                    </td>
                  )),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
