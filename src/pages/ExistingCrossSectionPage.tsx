import { zodResolver } from '@hookform/resolvers/zod';
import { useAtom } from 'jotai';
import { ROADWAY_RIGHT_OF_WAY_FT_ATOM } from '@/atoms';
import { BottomNavButtons } from '@/components/BottomNavButtons';
import { StreetEditor } from '@/components/StreetEditor';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { CROSS_SECTION_LOCATION_ATOM } from '@/atoms';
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
  const [rightOfWay, setRightOfWay] = useAtom(ROADWAY_RIGHT_OF_WAY_FT_ATOM);
  const [location, setLocation] = useAtom(CROSS_SECTION_LOCATION_ATOM);

  const form = useForm<ExistingCrossSectionFormValues>({
    resolver: zodResolver(
      EXISTING_CROSS_SECTION_SCHEMA,
    ) as Resolver<ExistingCrossSectionFormValues>,
    defaultValues: {
      rightOfWayFt: rightOfWay,
      location,
    },
  });

  function saveExistingCrossSection(values: ExistingCrossSectionFormValues) {
    if (values.rightOfWayFt == null || values.location == null) {
      return;
    }

    setRightOfWay(values.rightOfWayFt);
    setLocation(values.location);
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
            name="rightOfWayFt"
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
                  setRightOfWay(nextValue);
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
              setLocation(nextLocation);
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
