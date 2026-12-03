import { zodResolver } from '@hookform/resolvers/zod';
import { useAtom } from 'jotai';
import { BottomNavButtons } from '@/components/BottomNavButtons';
import { StreetEditor } from '@/components/StreetEditor';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { existingCrossSectionAtom } from '@/atoms';
import { CrossSectionLocationMap } from '@/components/CrossSectionLocationMap';
import { NumberField } from '@/components/ui/number-field';
import {
  existingCrossSectionSchema,
  type ExistingCrossSectionFormValues,
} from '@/existingCrossSection';
import { paths } from '@/paths';

export function ExistingCrossSectionPage() {
  const navigate = useNavigate();
  const [existing, setExisting] = useAtom(existingCrossSectionAtom);

  const form = useForm<ExistingCrossSectionFormValues>({
    resolver: zodResolver(
      existingCrossSectionSchema,
    ) as Resolver<ExistingCrossSectionFormValues>,
    defaultValues: existing,
  });

  function onSubmit(values: ExistingCrossSectionFormValues) {
    setExisting(values);
    navigate(paths.projectDetails);
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">
        Existing Cross Section
      </h1>
      <p className="mt-2 max-w-5xl text-muted-foreground">
        Use the widgets below to build your existing cross section.
      </p>

      <form className="mt-6" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div className="max-w-40">
          <Controller
            name="street.width"
            control={form.control}
            render={({ field, fieldState }) => (
              <NumberField
                name={field.name}
                label="Right-of-way"
                min={1}
                inputMode="decimal"
                step="any"
                endAdornment="ft"
                value={field.value}
                invalid={fieldState.invalid}
                error={fieldState.error}
                onChange={(nextValue) => {
                  field.onChange(nextValue);
                  setExisting((current) => ({
                    ...current,
                    street: { ...current.street, width: nextValue },
                  }));
                }}
                onBlur={field.onBlur}
              />
            )}
          />
        </div>
        <StreetEditor className="mt-6" />
        <Controller
          name="location"
          control={form.control}
          render={({ field, fieldState }) => (
            <CrossSectionLocationMap
              value={field.value}
              onChange={(nextLocation) => {
                field.onChange(nextLocation);
                setExisting((current) => ({
                  ...current,
                  location: nextLocation,
                }));
              }}
              invalid={fieldState.invalid}
              error={fieldState.error}
            />
          )}
        />
        <BottomNavButtons backTo={paths.home} continueSubmit />
      </form>
    </div>
  );
}
