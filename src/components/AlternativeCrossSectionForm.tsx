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
import { commitField } from '@/commitField';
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
import {
  getAlternativeWidthFt,
  isRightOfWayInRange,
  normalizeRightOfWayFt,
  parseWidthFt,
} from '@/rightOfWay';
import { StreetEditor } from './StreetEditor';

export function AlternativeCrossSectionForm({
  value,
  validateCount = 0,
  onCommit,
  onDelete,
}: {
  value: AlternativeCrossSectionFormValues;
  validateCount?: number;
  onCommit: (changes: Partial<AlternativeCrossSectionFormValues>) => void;
  onDelete: () => void;
}) {
  const projectDetails = useAtomValue(PROJECT_DETAILS_ATOM);
  const form = useForm<AlternativeCrossSectionFormValues>({
    resolver: zodResolver(ALTERNATIVE_CROSS_SECTION_SCHEMA),
    mode: 'onBlur',
    defaultValues: value,
  });

  useEffect(() => {
    if (validateCount > 0) {
      void form.trigger();
    }
  }, [form, validateCount]);

  function saveField(
    name:
      | 'alternativeName'
      | 'hasParallelBikeFacility'
      | 'targetSpeedMph'
      | 'averageDailyTraffic',
  ) {
    void commitField(form, name, (fieldValue) =>
      onCommit({ [name]: fieldValue }),
    );
  }

  function parseSignedWidthFt(text: string) {
    const widthFt = parseWidthFt(text);
    return text.trim().startsWith('-') ? -widthFt : widthFt;
  }

  function saveAdditionalRightOfWay() {
    const { baseRightOfWayFt } = value;
    let additionalFt = form.getValues('additionalRightOfWayFt') ?? 0;
    const totalFt = getAlternativeWidthFt(baseRightOfWayFt, additionalFt);
    if (isRightOfWayInRange(totalFt)) {
      additionalFt = getAlternativeWidthFt(
        normalizeRightOfWayFt(totalFt) - baseRightOfWayFt,
        0,
      );
    }
    form.setValue('additionalRightOfWayFt', additionalFt);
    form.setValue(
      'street.width',
      getAlternativeWidthFt(baseRightOfWayFt, additionalFt),
    );
    void commitField(form, 'additionalRightOfWayFt', (additionalRightOfWayFt) =>
      onCommit({
        additionalRightOfWayFt,
        street: {
          ...value.street,
          width: getAlternativeWidthFt(
            baseRightOfWayFt,
            additionalRightOfWayFt,
          ),
        },
      }),
    );
  }

  const currentSpeedMph =
    projectDetails.percentileSpeed85Mph ?? projectDetails.postedSpeedLimitMph;

  return (
    <div className="space-y-4">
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
                  onCommit={() => saveField('alternativeName')}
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
                  onChange={(nextValue) => {
                    field.onChange(nextValue);
                    saveField('hasParallelBikeFacility');
                  }}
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
                    Target
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="hover:bg-transparent">
                  <TableCell className="whitespace-normal">Speed</TableCell>
                  <TableCell className="flex flex-col items-center justify-center bg-muted/40 text-center align-middle">
                    <span className="font-medium">{currentSpeedMph}</span>
                    <span className="block text-xs text-muted-foreground">
                      {projectDetails.percentileSpeed85Mph
                        ? '85th percentile'
                        : 'Posted'}
                    </span>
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
                          onCommit={() => saveField('targetSpeedMph')}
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
                    {projectDetails.averageDailyTraffic?.toLocaleString()}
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
                          onCommit={() => saveField('averageDailyTraffic')}
                        />
                      )}
                    />
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-transparent">
                  <TableCell className="whitespace-normal">
                    Additional right-of-way
                  </TableCell>
                  <TableCell className="bg-muted/40 text-center align-middle">
                    <span className="font-medium">
                      {value.baseRightOfWayFt} ft
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Existing
                    </span>
                  </TableCell>
                  <TableCell className="bg-muted/20 align-middle">
                    <Controller
                      name="additionalRightOfWayFt"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <NumberField
                          name={field.name}
                          aria-label="Additional right-of-way"
                          endAdornment="ft"
                          inputMode="decimal"
                          parse={parseSignedWidthFt}
                          committedValue={value.additionalRightOfWayFt}
                          value={field.value}
                          invalid={fieldState.invalid}
                          error={fieldState.error}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          onCommit={saveAdditionalRightOfWay}
                        />
                      )}
                    />
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {value.baseRightOfWayFt} ft +{' '}
                      {value.additionalRightOfWayFt} ft = {value.street.width}{' '}
                      ft total
                    </span>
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
      <StreetEditor
        id={value.id}
        street={value.street}
        onChange={(street) => onCommit({ street })}
      />
    </div>
  );
}
