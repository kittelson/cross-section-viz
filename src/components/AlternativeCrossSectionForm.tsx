import { zodResolver } from '@hookform/resolvers/zod';
import { useAtomValue } from 'jotai';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { PROJECT_DETAILS_ATOM } from '@/atoms';
import {
  ALTERNATIVE_CROSS_SECTION_SCHEMA,
  type AlternativeCrossSectionFormValues,
} from '@/alternativeCrossSection';
import { NumberField } from '@/components/ui/number-field';
import { TextField } from '@/components/ui/text-field';
import { YesNoField } from '@/components/ui/yes-no-field';

export function AlternativeCrossSectionForm({
  value,
  onChange,
}: {
  value: AlternativeCrossSectionFormValues;
  onChange: (value: AlternativeCrossSectionFormValues) => void;
}) {
  const projectDetails = useAtomValue(PROJECT_DETAILS_ATOM);
  const form = useForm<AlternativeCrossSectionFormValues>({
    resolver: zodResolver(ALTERNATIVE_CROSS_SECTION_SCHEMA),
    mode: 'onBlur',
    defaultValues: value,
  });

  useEffect(
    () =>
      form.subscribe({
        formState: { values: true },
        callback: ({ values }) => onChange(values),
      }),
    [form, onChange],
  );

  return (
    <form
      className="grid items-start gap-x-4 gap-y-3 sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-[minmax(0,1.5fr)]"
      noValidate
    >
      <div className="sm:col-span-2 lg:col-span-1">
        <Controller
          name="alternativeName"
          control={form.control}
          render={({ field, fieldState }) => (
            <TextField
              name={field.name}
              label="Alternative name"
              value={field.value}
              invalid={fieldState.invalid}
              error={fieldState.error}
              onChange={field.onChange}
            />
          )}
        />
      </div>
      <Controller
        name="targetSpeedMph"
        control={form.control}
        render={({ field, fieldState }) => (
          <NumberField
            name={field.name}
            label="Target speed"
            endAdornment="mph"
            step={5}
            min={5}
            max={90}
            value={field.value}
            invalid={fieldState.invalid}
            error={fieldState.error}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <div className="flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">
          Existing posted speed:{' '}
          <span className="font-semibold">
            {projectDetails.postedSpeedLimitMph} mph
          </span>
        </p>
        {!!projectDetails.percentileSpeed85Mph && (
          <p className="text-xs text-muted-foreground">
            Existing 85th percentile speed:{' '}
            <span className="font-semibold">
              {projectDetails.percentileSpeed85Mph} mph
            </span>
          </p>
        )}
      </div>
      <Controller
        name="hasParallelBikeFacility"
        control={form.control}
        render={({ field, fieldState }) => (
          <YesNoField
            name={field.name}
            label="Parallel bike facility?"
            value={field.value}
            invalid={fieldState.invalid}
            error={fieldState.error}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name="averageDailyTraffic"
        control={form.control}
        render={({ field, fieldState }) => (
          <NumberField
            name={field.name}
            label="Average daily traffic"
            endAdornment="veh/day"
            value={field.value}
            invalid={fieldState.invalid}
            error={fieldState.error}
            onChange={field.onChange}
          />
        )}
      />
    </form>
  );
}
