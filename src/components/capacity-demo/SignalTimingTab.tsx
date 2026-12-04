import { Controller, useWatch, type Control } from 'react-hook-form';
import {
  calculateGcRatio,
  capacityDemoHours,
  formatCapacityDemoHour,
  getCorridorDirectionLabels,
  primaryCorridorDirectionOptions,
  type CapacityDemoFormValues,
} from '@/capacityDemo';
import {
  CalculatedValue,
  CompactNumberInput,
  CompactSelect,
} from '@/components/capacity-demo/formControls';
import { Field, FieldError } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const timingInputFields = [
  'existingPrimaryGreen',
  'existingPrimaryCycle',
  'proposedPrimaryGreen',
  'proposedPrimaryCycle',
  'existingOppositeGreen',
  'existingOppositeCycle',
  'proposedOppositeGreen',
  'proposedOppositeCycle',
] as const;

export function SignalTimingTab({
  control,
}: {
  control: Control<CapacityDemoFormValues>;
}) {
  const direction = useWatch({
    control,
    name: 'primaryCorridorDirection',
  });
  const signalTiming = useWatch({ control, name: 'signalTiming' });
  const labels = getCorridorDirectionLabels(direction);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-medium">Signal timing inputs</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter green time and cycle length for existing and proposed
          conditions. Green time excludes yellow and red. g/C is calculated
          automatically.
        </p>
      </div>

      <Field className="max-w-md gap-1">
        <Label htmlFor="primaryCorridorDirection" className="text-xs">
          Primary corridor direction
        </Label>
        <Controller
          name="primaryCorridorDirection"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <CompactSelect
                name={field.name}
                value={field.value}
                invalid={fieldState.invalid}
                aria-label="Primary corridor direction"
                placeholder="Select direction"
                options={primaryCorridorDirectionOptions}
                onValueChange={field.onChange}
              />
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} className="mt-1" />
              ) : null}
            </>
          )}
        />
      </Field>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full min-w-[72rem] border-collapse text-xs">
          <thead>
            <tr className="border-b bg-muted/50">
              <th
                rowSpan={3}
                className="border-r px-2 py-1.5 text-left font-medium"
              >
                Hour
              </th>
              <th
                colSpan={6}
                className="border-r px-2 py-1.5 text-center font-medium"
              >
                {labels.primary}
              </th>
              <th colSpan={6} className="px-2 py-1.5 text-center font-medium">
                {labels.opposite}
              </th>
            </tr>
            <tr className="border-b bg-muted/30">
              <th className="border-r px-1 py-1 font-medium" colSpan={3}>
                Existing
              </th>
              <th className="border-r px-1 py-1 font-medium" colSpan={3}>
                Proposed
              </th>
              <th className="border-r px-1 py-1 font-medium" colSpan={3}>
                Existing
              </th>
              <th className="px-1 py-1 font-medium" colSpan={3}>
                Proposed
              </th>
            </tr>
            <tr className="border-b bg-muted/20">
              {Array.from({ length: 4 }).flatMap((_, groupIndex) =>
                ['Green (s)', 'Cycle (s)', 'g/C'].map((label, labelIndex) => {
                  const index = groupIndex * 3 + labelIndex;
                  return (
                    <th
                      key={`${groupIndex}-${label}`}
                      className={cn(
                        'px-1 py-1 font-medium',
                        index < 11 && 'border-r',
                      )}
                    >
                      {label}
                    </th>
                  );
                }),
              )}
            </tr>
          </thead>
          <tbody>
            {capacityDemoHours.map((hour) => {
              const timing = signalTiming?.[hour];
              const calculated = [
                calculateGcRatio(
                  timing?.existingPrimaryGreen,
                  timing?.existingPrimaryCycle,
                ),
                calculateGcRatio(
                  timing?.proposedPrimaryGreen,
                  timing?.proposedPrimaryCycle,
                ),
                calculateGcRatio(
                  timing?.existingOppositeGreen,
                  timing?.existingOppositeCycle,
                ),
                calculateGcRatio(
                  timing?.proposedOppositeGreen,
                  timing?.proposedOppositeCycle,
                ),
              ];

              return (
                <tr key={hour} className="border-b last:border-b-0">
                  <td className="border-r px-2 py-1 font-medium tabular-nums">
                    {formatCapacityDemoHour(hour)}
                  </td>
                  {Array.from({ length: 4 }).flatMap((_, groupIndex) => {
                    const greenField = timingInputFields[groupIndex * 2];
                    const cycleField = timingInputFields[groupIndex * 2 + 1];
                    return [
                      <td
                        key={`${hour}-${greenField}`}
                        className="border-r px-1 py-0.5"
                      >
                        <Controller
                          name={`signalTiming.${hour}.${greenField}`}
                          control={control}
                          render={({ field, fieldState }) => (
                            <CompactNumberInput
                              name={field.name}
                              value={field.value}
                              invalid={fieldState.invalid}
                              aria-label={`${formatCapacityDemoHour(hour)} ${greenField}`}
                              min={0}
                              max={1000}
                              step="any"
                              inputMode="decimal"
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                          )}
                        />
                      </td>,
                      <td
                        key={`${hour}-${cycleField}`}
                        className="border-r px-1 py-0.5"
                      >
                        <Controller
                          name={`signalTiming.${hour}.${cycleField}`}
                          control={control}
                          render={({ field, fieldState }) => (
                            <CompactNumberInput
                              name={field.name}
                              value={field.value}
                              invalid={fieldState.invalid}
                              aria-label={`${formatCapacityDemoHour(hour)} ${cycleField}`}
                              min={0}
                              max={1000}
                              step="any"
                              inputMode="decimal"
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                          )}
                        />
                      </td>,
                      <td
                        key={`${hour}-gc-${groupIndex}`}
                        className={cn(
                          'px-1 py-0.5',
                          groupIndex < 3 && 'border-r',
                        )}
                      >
                        <CalculatedValue value={calculated[groupIndex]} />
                      </td>,
                    ];
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
