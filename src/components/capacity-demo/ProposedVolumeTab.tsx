import type { Control, UseFormSetValue } from 'react-hook-form';
import type { CapacityDemoFormValues } from '@/capacityDemo';
import { TurningMovementTable } from '@/components/capacity-demo/TurningMovementTable';

export function ProposedVolumeTab({
  control,
  setValue,
}: {
  control: Control<CapacityDemoFormValues>;
  setValue: UseFormSetValue<CapacityDemoFormValues>;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-medium">Volume inputs</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Input 24-hour turning movement counts for all approaches for the
          proposed condition. This may match existing. Enter a value for every
          cell, or paste a 24×12 grid from Excel/CSV.
        </p>
      </div>
      <TurningMovementTable
        control={control}
        setValue={setValue}
        name="proposedVolume"
      />
    </section>
  );
}
