import { zodResolver } from '@hookform/resolvers/zod';
import { useAtom } from 'jotai';
import { BottomNavButtons } from '@/components/BottomNavButtons';
import { StreetEditor } from '@/components/StreetEditor';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { EXISTING_CROSS_SECTION_ATOM } from '@/atoms';
import { CrossSectionLocationMap } from '@/components/CrossSectionLocationMap';
import { NumberField } from '@/components/ui/number-field';
import {
  EXISTING_CROSS_SECTION_SCHEMA,
  type ExistingCrossSectionFormValues,
} from '@/existingCrossSection';
import { PATHS } from '@/paths';

const FORM_ID = 'existing-cross-section-form';

export function ExistingCrossSectionPage() {
  const navigate = useNavigate();
  const [existing, setExisting] = useAtom(EXISTING_CROSS_SECTION_ATOM);

  const form = useForm<ExistingCrossSectionFormValues>({
    resolver: zodResolver(
      EXISTING_CROSS_SECTION_SCHEMA,
    ) as Resolver<ExistingCrossSectionFormValues>,
    defaultValues: existing,
  });

  function saveExistingCrossSection(values: ExistingCrossSectionFormValues) {
    setExisting(values);
    navigate(PATHS.projectDetails);
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">
        Existing Cross Section
      </h1>
      <p className="mt-2 max-w-5xl text-muted-foreground">
        Use the widgets below to build your existing cross section.
      </p>

      {/* Only the right-of-way field is inside the form: the editor's buttons
          would otherwise submit it. */}
      <form
        id={FORM_ID}
        className="mt-6"
        onSubmit={form.handleSubmit(saveExistingCrossSection)}
        noValidate
      >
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
      </form>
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
      <BottomNavButtons backTo={PATHS.home} continueSubmit formId={FORM_ID} />
    </div>
  );
}
