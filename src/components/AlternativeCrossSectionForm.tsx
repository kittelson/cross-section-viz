import { zodResolver } from '@hookform/resolvers/zod';
import { useAtomValue } from 'jotai';
import { Trash } from 'lucide-react';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { PROJECT_DETAILS_ATOM } from '@/atoms';
import {
  ALTERNATIVE_CROSS_SECTION_SCHEMA,
  type AlternativeCrossSectionFormValues,
} from '@/alternativeCrossSection';
import { Button } from '@/components/ui/button';
import { NumberField } from '@/components/ui/number-field';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TextField } from '@/components/ui/text-field';
import { YesNoField } from '@/components/ui/yes-no-field';
import { StreetEditor } from './StreetEditor';

export function AlternativeCrossSectionForm({
  value,
  onChange,
  onDelete,
}: {
  value: AlternativeCrossSectionFormValues;
  onChange: (value: AlternativeCrossSectionFormValues) => void;
  onDelete: () => void;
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

  const currentSpeedMph =
    projectDetails.percentileSpeed85Mph ?? projectDetails.postedSpeedLimitMph;
  const currentSpeedCaption = projectDetails.percentileSpeed85Mph
    ? '85th percentile speed'
    : 'Posted speed';

  return (
    <form className="space-y-4" noValidate>
      <div className="flex justify-between">
        <div className="flex gap-12">
          <div className="flex w-100 flex-col gap-2">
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
          <div className="w-fit">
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
          </div>
          <div className="max-w-150">
            <Table className="min-w-[27rem]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[40%]" />
                  <TableHead className="w-[25%] bg-muted/60 text-center">
                    Current
                  </TableHead>
                  <TableHead className="w-[35%] bg-muted/30 text-center">
                    Goal
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="hover:bg-transparent">
                  <TableCell className="whitespace-normal">
                    {currentSpeedCaption}
                  </TableCell>
                  <TableCell className="bg-muted/40 text-center align-middle">
                    <span className="font-medium">{currentSpeedMph}</span>
                  </TableCell>
                  <TableCell className="bg-muted/20 align-middle">
                    <Controller
                      name="targetSpeedMph"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <NumberField
                          name={field.name}
                          aria-label="Goal target speed"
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
                  </TableCell>
                </TableRow>

                <TableRow className="hover:bg-transparent">
                  <TableCell className="whitespace-normal">
                    Average daily traffic
                  </TableCell>
                  <TableCell className="bg-muted/40 text-center align-middle font-medium">
                    {projectDetails.averageDailyTraffic.toLocaleString()}
                  </TableCell>
                  <TableCell className="bg-muted/20 align-middle">
                    <Controller
                      name="averageDailyTraffic"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <NumberField
                          name={field.name}
                          aria-label="Goal average daily traffic"
                          endAdornment="veh/day"
                          value={field.value}
                          invalid={fieldState.invalid}
                          error={fieldState.error}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
        <Button
          className="w-fit"
          type="button"
          variant="destructive"
          aria-label="Delete alternative"
          onClick={onDelete}
        >
          Delete <Trash className="ml-2 h-4 w-4" />
        </Button>
      </div>
      <StreetEditor />
    </form>
  );
}
