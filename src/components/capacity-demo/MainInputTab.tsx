import { useMemo, useState } from 'react';
import {
  Controller,
  useWatch,
  type Control,
  type UseFormSetValue,
} from 'react-hook-form';
import {
  calculateApproachCapacity,
  calculateConflictingVolume,
  calculateGcRatio,
  capacityControlTypeOptions,
  capacityDemoHours,
  formatCapacityDemoHour,
  getApproachDirection,
  getCorridorDirectionLabels,
  getSaturationFlowRate,
  isRoundaboutControlType,
  parseHourlyVolumePaste,
  primaryCorridorDirectionOptions,
  type CapacityDemoFormValues,
} from '@/capacityDemo';
import {
  CalculatedValue,
  CompactNumberInput,
  CompactSelect,
  CompactTextInput,
  OptionalCue,
} from '@/components/capacity-demo/formControls';
import { Button } from '@/components/ui/button';
import { Field, FieldError } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export function MainInputTab({
  control,
  setValue,
}: {
  control: Control<CapacityDemoFormValues>;
  setValue: UseFormSetValue<CapacityDemoFormValues>;
}) {
  const [pasteMessage, setPasteMessage] = useState<string | null>(null);
  const [pasteError, setPasteError] = useState<string | null>(null);

  function applyHourlyVolumePaste(text: string) {
    const result = parseHourlyVolumePaste(text);
    if (!result.ok) {
      setPasteMessage(null);
      setPasteError(result.error);
      return;
    }

    setValue('hourlyVolume', result.rows, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    setPasteError(null);
    setPasteMessage('Pasted 24×4 hourly volume values into the grid.');
  }

  const direction = useWatch({
    control,
    name: 'primaryCorridorDirection',
  });
  const existingControlType = useWatch({
    control,
    name: 'existing.controlType',
  });
  const proposedControlType = useWatch({
    control,
    name: 'proposed.controlType',
  });
  const existingThruLanesPrimary = useWatch({
    control,
    name: 'existing.thruLanesPrimary',
  });
  const existingThruLanesOpposite = useWatch({
    control,
    name: 'existing.thruLanesOpposite',
  });
  const proposedThruLanesPrimary = useWatch({
    control,
    name: 'proposed.thruLanesPrimary',
  });
  const proposedThruLanesOpposite = useWatch({
    control,
    name: 'proposed.thruLanesOpposite',
  });
  const signalTiming = useWatch({ control, name: 'signalTiming' });
  const hourlyCapacity = useWatch({ control, name: 'hourlyCapacity' });
  const hourlyVolume = useWatch({ control, name: 'hourlyVolume' });
  const existingVolume = useWatch({ control, name: 'existingVolume' });
  const proposedVolume = useWatch({ control, name: 'proposedVolume' });

  const labels = useMemo(
    () => getCorridorDirectionLabels(direction),
    [direction],
  );
  const directionLabel =
    primaryCorridorDirectionOptions.find(
      (option) => option.value === direction,
    )?.label ?? '—';
  const existingSat = getSaturationFlowRate(existingControlType);
  const proposedSat = getSaturationFlowRate(proposedControlType);

  return (
    <div className="space-y-8">
      <section className="space-y-3 rounded-lg border bg-card p-4">
        <h2 className="text-lg font-medium">Inputs</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field className="gap-1">
            <div className="flex items-center gap-2">
              <Label htmlFor="intersection" className="text-xs">
                Intersection
              </Label>
              <OptionalCue />
            </div>
            <Controller
              name="intersection"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <CompactTextInput
                    name={field.name}
                    value={field.value}
                    invalid={fieldState.invalid}
                    aria-label="Intersection"
                    onChange={field.onChange}
                  />
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} className="mt-1" />
                  ) : null}
                </>
              )}
            />
          </Field>

          <Field className="gap-1">
            <Label className="text-xs">Primary corridor direction</Label>
            <CalculatedValue value={directionLabel} />
            <p className="text-xs text-muted-foreground">
              Set on the Signal Timing tab.
            </p>
          </Field>

          <Field className="gap-1">
            <div className="flex items-center gap-2">
              <Label htmlFor="analysisYear" className="text-xs">
                Analysis year
              </Label>
              <OptionalCue />
            </div>
            <Controller
              name="analysisYear"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <CompactNumberInput
                    name={field.name}
                    value={field.value}
                    invalid={fieldState.invalid}
                    aria-label="Analysis year"
                    min={1990}
                    max={2100}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} className="mt-1" />
                  ) : null}
                </>
              )}
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4 rounded-lg border bg-card p-4">
        <div>
          <h2 className="text-lg font-medium">1. Capacity</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter hourly capacity if available. Blank cells auto-calculate:
            Signal uses saturation flow × thru lanes × g/C; roundabouts use the
            RAB Calc exponential formulas from conflicting turning volumes.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {(['existing', 'proposed'] as const).map((scenario) => {
            const controlType =
              scenario === 'existing'
                ? existingControlType
                : proposedControlType;
            const saturation = getSaturationFlowRate(controlType);
            const isRoundabout = isRoundaboutControlType(controlType);

            return (
              <div key={scenario} className="space-y-3 rounded-md border p-3">
                <h3 className="text-sm font-semibold tracking-tight capitalize">
                  {scenario}
                </h3>

                <Field className="gap-1">
                  <div className="flex items-center gap-2">
                    <Label className="text-xs">Control type</Label>
                    <OptionalCue />
                  </div>
                  <Controller
                    name={`${scenario}.controlType`}
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <CompactSelect
                          name={field.name}
                          value={field.value}
                          invalid={fieldState.invalid}
                          aria-label={`${scenario} control type`}
                          placeholder="Select control type"
                          options={capacityControlTypeOptions}
                          onValueChange={field.onChange}
                        />
                        {fieldState.invalid ? (
                          <FieldError
                            errors={[fieldState.error]}
                            className="mt-1"
                          />
                        ) : null}
                      </>
                    )}
                  />
                </Field>

                <Field className="gap-1">
                  <Label className="text-xs">Saturation flow rate</Label>
                  <CalculatedValue value={saturation} />
                  {controlType === 'signal' ? (
                    <p className="text-xs text-muted-foreground">
                      Automatically set for signals.
                    </p>
                  ) : isRoundabout ? (
                    <p className="text-xs text-muted-foreground">
                      Not used for roundabouts (capacity from RAB Calc).
                    </p>
                  ) : null}
                </Field>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field className="gap-1">
                    <div className="flex items-center gap-2">
                      <Label className="text-xs">
                        # of thru lanes ({labels.primary})
                      </Label>
                      {!isRoundabout ? <OptionalCue /> : null}
                    </div>
                    {isRoundabout ? (
                      <>
                        <CalculatedValue value="NA" />
                        <p className="text-xs text-muted-foreground">
                          Spreadsheet sets thru lanes to NA for roundabouts.
                        </p>
                      </>
                    ) : (
                      <Controller
                        name={`${scenario}.thruLanesPrimary`}
                        control={control}
                        render={({ field, fieldState }) => (
                          <>
                            <CompactNumberInput
                              name={field.name}
                              value={field.value}
                              invalid={fieldState.invalid}
                              aria-label={`${scenario} thru lanes ${labels.primary}`}
                              min={1}
                              max={10}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                            {fieldState.invalid ? (
                              <FieldError
                                errors={[fieldState.error]}
                                className="mt-1"
                              />
                            ) : null}
                          </>
                        )}
                      />
                    )}
                  </Field>
                  <Field className="gap-1">
                    <div className="flex items-center gap-2">
                      <Label className="text-xs">
                        # of thru lanes ({labels.opposite})
                      </Label>
                      {!isRoundabout ? <OptionalCue /> : null}
                    </div>
                    {isRoundabout ? (
                      <>
                        <CalculatedValue value="NA" />
                        <p className="text-xs text-muted-foreground">
                          Spreadsheet sets thru lanes to NA for roundabouts.
                        </p>
                      </>
                    ) : (
                      <Controller
                        name={`${scenario}.thruLanesOpposite`}
                        control={control}
                        render={({ field, fieldState }) => (
                          <>
                            <CompactNumberInput
                              name={field.name}
                              value={field.value}
                              invalid={fieldState.invalid}
                              aria-label={`${scenario} thru lanes ${labels.opposite}`}
                              min={1}
                              max={10}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                            {fieldState.invalid ? (
                              <FieldError
                                errors={[fieldState.error]}
                                className="mt-1"
                              />
                            ) : null}
                          </>
                        )}
                      />
                    )}
                  </Field>
                </div>
              </div>
            );
          })}
        </div>

        <div className="overflow-x-auto rounded-md border">
          <table className="w-full min-w-[56rem] border-collapse text-xs">
            <thead>
              <tr className="border-b bg-muted/50">
                <th
                  rowSpan={2}
                  className="border-r px-2 py-1.5 text-left font-medium"
                >
                  Hour
                </th>
                <th
                  colSpan={4}
                  className="border-r px-2 py-1.5 text-center font-medium"
                >
                  {labels.primary}
                </th>
                <th colSpan={4} className="px-2 py-1.5 text-center font-medium">
                  {labels.opposite}
                </th>
              </tr>
              <tr className="border-b bg-muted/30">
                <th className="border-r px-1 py-1 font-medium">Existing g/C</th>
                <th className="border-r px-1 py-1 font-medium">
                  Existing capacity
                </th>
                <th className="border-r px-1 py-1 font-medium">Proposed g/C</th>
                <th className="border-r px-1 py-1 font-medium">
                  Proposed capacity
                </th>
                <th className="border-r px-1 py-1 font-medium">Existing g/C</th>
                <th className="border-r px-1 py-1 font-medium">
                  Existing capacity
                </th>
                <th className="border-r px-1 py-1 font-medium">Proposed g/C</th>
                <th className="px-1 py-1 font-medium">Proposed capacity</th>
              </tr>
            </thead>
            <tbody>
              {(hourlyCapacity ?? capacityDemoHours.map((hour) => ({ hour }))).map(
                (row, index) => {
                  const timing = signalTiming?.[index];
                  const gc = {
                    existingPrimary: calculateGcRatio(
                      timing?.existingPrimaryGreen,
                      timing?.existingPrimaryCycle,
                    ),
                    proposedPrimary: calculateGcRatio(
                      timing?.proposedPrimaryGreen,
                      timing?.proposedPrimaryCycle,
                    ),
                    existingOpposite: calculateGcRatio(
                      timing?.existingOppositeGreen,
                      timing?.existingOppositeCycle,
                    ),
                    proposedOpposite: calculateGcRatio(
                      timing?.proposedOppositeGreen,
                      timing?.proposedOppositeCycle,
                    ),
                  };
                  const primaryApproach = getApproachDirection(
                    direction,
                    'primary',
                  );
                  const oppositeApproach = getApproachDirection(
                    direction,
                    'opposite',
                  );
                  const existingTurning = existingVolume?.[index];
                  const proposedTurning = proposedVolume?.[index];
                  const auto = {
                    existingPrimary: calculateApproachCapacity({
                      controlType: existingControlType,
                      saturationFlowRate: existingSat,
                      thruLanes: existingThruLanesPrimary,
                      gcRatio: gc.existingPrimary,
                      enteredCapacity: null,
                      conflictingVolume: primaryApproach
                        ? calculateConflictingVolume(
                            existingTurning,
                            primaryApproach,
                          )
                        : null,
                    }),
                    proposedPrimary: calculateApproachCapacity({
                      controlType: proposedControlType,
                      saturationFlowRate: proposedSat,
                      thruLanes: proposedThruLanesPrimary,
                      gcRatio: gc.proposedPrimary,
                      enteredCapacity: null,
                      conflictingVolume: primaryApproach
                        ? calculateConflictingVolume(
                            proposedTurning,
                            primaryApproach,
                          )
                        : null,
                    }),
                    existingOpposite: calculateApproachCapacity({
                      controlType: existingControlType,
                      saturationFlowRate: existingSat,
                      thruLanes: existingThruLanesOpposite,
                      gcRatio: gc.existingOpposite,
                      enteredCapacity: null,
                      conflictingVolume: oppositeApproach
                        ? calculateConflictingVolume(
                            existingTurning,
                            oppositeApproach,
                          )
                        : null,
                    }),
                    proposedOpposite: calculateApproachCapacity({
                      controlType: proposedControlType,
                      saturationFlowRate: proposedSat,
                      thruLanes: proposedThruLanesOpposite,
                      gcRatio: gc.proposedOpposite,
                      enteredCapacity: null,
                      conflictingVolume: oppositeApproach
                        ? calculateConflictingVolume(
                            proposedTurning,
                            oppositeApproach,
                          )
                        : null,
                    }),
                  };

                  return (
                    <tr key={row.hour} className="border-b last:border-b-0">
                      <td className="border-r px-2 py-1 font-medium tabular-nums">
                        {formatCapacityDemoHour(row.hour)}
                      </td>
                      <td className="border-r px-1 py-0.5">
                        <CalculatedValue value={gc.existingPrimary} />
                      </td>
                      <td className="border-r px-1 py-0.5">
                        <Controller
                          name={`hourlyCapacity.${index}.existingPrimaryCapacity`}
                          control={control}
                          render={({ field, fieldState }) => (
                            <CompactNumberInput
                              name={field.name}
                              value={field.value}
                              invalid={fieldState.invalid}
                              aria-label={`${formatCapacityDemoHour(row.hour)} existing primary capacity`}
                              min={0}
                              max={10000}
                              placeholder={
                                auto.existingPrimary != null
                                  ? String(auto.existingPrimary)
                                  : undefined
                              }
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                          )}
                        />
                      </td>
                      <td className="border-r px-1 py-0.5">
                        <CalculatedValue value={gc.proposedPrimary} />
                      </td>
                      <td className="border-r px-1 py-0.5">
                        <Controller
                          name={`hourlyCapacity.${index}.proposedPrimaryCapacity`}
                          control={control}
                          render={({ field, fieldState }) => (
                            <CompactNumberInput
                              name={field.name}
                              value={field.value}
                              invalid={fieldState.invalid}
                              aria-label={`${formatCapacityDemoHour(row.hour)} proposed primary capacity`}
                              min={0}
                              max={10000}
                              placeholder={
                                auto.proposedPrimary != null
                                  ? String(auto.proposedPrimary)
                                  : undefined
                              }
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                          )}
                        />
                      </td>
                      <td className="border-r px-1 py-0.5">
                        <CalculatedValue value={gc.existingOpposite} />
                      </td>
                      <td className="border-r px-1 py-0.5">
                        <Controller
                          name={`hourlyCapacity.${index}.existingOppositeCapacity`}
                          control={control}
                          render={({ field, fieldState }) => (
                            <CompactNumberInput
                              name={field.name}
                              value={field.value}
                              invalid={fieldState.invalid}
                              aria-label={`${formatCapacityDemoHour(row.hour)} existing opposite capacity`}
                              min={0}
                              max={10000}
                              placeholder={
                                auto.existingOpposite != null
                                  ? String(auto.existingOpposite)
                                  : undefined
                              }
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                          )}
                        />
                      </td>
                      <td className="border-r px-1 py-0.5">
                        <CalculatedValue value={gc.proposedOpposite} />
                      </td>
                      <td className="px-1 py-0.5">
                        <Controller
                          name={`hourlyCapacity.${index}.proposedOppositeCapacity`}
                          control={control}
                          render={({ field, fieldState }) => (
                            <CompactNumberInput
                              name={field.name}
                              value={field.value}
                              invalid={fieldState.invalid}
                              aria-label={`${formatCapacityDemoHour(row.hour)} proposed opposite capacity`}
                              min={0}
                              max={10000}
                              placeholder={
                                auto.proposedOpposite != null
                                  ? String(auto.proposedOpposite)
                                  : undefined
                              }
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                          )}
                        />
                      </td>
                    </tr>
                  );
                },
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4 rounded-lg border bg-card p-4">
        <div>
          <h2 className="text-lg font-medium">2. Hourly volume</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter hourly thru-lane volume for both directions under existing and
            proposed conditions. Values default to 0.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                applyHourlyVolumePaste(await navigator.clipboard.readText());
              } catch {
                setPasteMessage(null);
                setPasteError(
                  'Could not read the clipboard. Click a cell in the grid and paste with Ctrl+V / ⌘V instead.',
                );
              }
            }}
          >
            Paste 24×4 grid
          </Button>
          <p className="text-xs text-muted-foreground">
            Copy 24 rows × 4 columns from Excel/CSV (optional hour column or
            header row; 4×24 also works), then paste here or into the grid.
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
          className="overflow-x-auto rounded-md border"
          onPaste={(event) => {
            const text = event.clipboardData.getData('text/plain');
            if (!text.includes('\t') && !text.includes('\n')) {
              return;
            }
            event.preventDefault();
            applyHourlyVolumePaste(text);
          }}
        >
          <table className="w-full min-w-[40rem] border-collapse text-xs">
            <thead>
              <tr className="border-b bg-muted/50">
                <th
                  rowSpan={2}
                  className="border-r px-2 py-1.5 text-left font-medium"
                >
                  Hour
                </th>
                <th
                  colSpan={2}
                  className="border-r px-2 py-1.5 text-center font-medium"
                >
                  Existing
                </th>
                <th colSpan={2} className="px-2 py-1.5 text-center font-medium">
                  Proposed
                </th>
              </tr>
              <tr className="border-b bg-muted/30">
                <th className="border-r px-1 py-1 font-medium">
                  {labels.primary}
                </th>
                <th className="border-r px-1 py-1 font-medium">
                  {labels.opposite}
                </th>
                <th className="border-r px-1 py-1 font-medium">
                  {labels.primary}
                </th>
                <th className="px-1 py-1 font-medium">{labels.opposite}</th>
              </tr>
            </thead>
            <tbody>
              {(hourlyVolume ?? capacityDemoHours.map((hour) => ({ hour }))).map(
                (row, index) => (
                  <tr key={row.hour} className="border-b last:border-b-0">
                    <td className="border-r px-2 py-1 font-medium tabular-nums">
                      {formatCapacityDemoHour(row.hour)}
                    </td>
                    {(
                      [
                        'existingPrimary',
                        'existingOpposite',
                        'proposedPrimary',
                        'proposedOpposite',
                      ] as const
                    ).map((fieldName, cellIndex) => (
                      <td
                        key={fieldName}
                        className={cn(
                          'px-1 py-0.5',
                          cellIndex < 3 && 'border-r',
                        )}
                      >
                        <Controller
                          name={`hourlyVolume.${index}.${fieldName}`}
                          control={control}
                          render={({ field, fieldState }) => (
                            <>
                              <CompactNumberInput
                                name={field.name}
                                value={field.value}
                                invalid={fieldState.invalid}
                                aria-label={`${formatCapacityDemoHour(row.hour)} ${fieldName}`}
                                min={0}
                                max={100000}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                              />
                              {fieldState.invalid ? (
                                <FieldError
                                  errors={[fieldState.error]}
                                  className="mt-0.5 text-[10px] leading-tight"
                                />
                              ) : null}
                            </>
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
