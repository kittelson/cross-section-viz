import { zodResolver } from '@hookform/resolvers/zod';
import { useAtom, useSetAtom } from 'jotai';
import { commitField } from '@/commitField';
import { BottomNavButtons } from '@/components/BottomNavButtons';
import { StreetEditor } from '@/components/StreetEditor';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { ALTERNATIVES_ATOM, EXISTING_CROSS_SECTION_ATOM } from '@/atoms';
import { CrossSectionLocationMap } from '@/components/CrossSectionLocationMap';
import { NumberField } from '@/components/ui/number-field';
import {
  EXISTING_CROSS_SECTION_SCHEMA,
  type ExistingCrossSectionFormValues,
} from '@/existingCrossSection';
import { PATHS } from '@/paths';
import {
  getAlternativeWidthFt,
  MAX_RIGHT_OF_WAY_FT,
  MIN_RIGHT_OF_WAY_FT,
  normalizeRightOfWayFt,
  parseWidthFt,
} from '@/rightOfWay';
import type { Street } from '@/schema/street';
import { useRaiseFurthestStep } from '@/useRaiseFurthestStep';

const FORM_ID = 'existing-cross-section-form';

export function ExistingCrossSectionPage() {
  const navigate = useNavigate();
  const raiseFurthestStep = useRaiseFurthestStep();
  const [existing, setExisting] = useAtom(EXISTING_CROSS_SECTION_ATOM);
  const setAlternatives = useSetAtom(ALTERNATIVES_ATOM);

  const form = useForm<ExistingCrossSectionFormValues>({
    resolver: zodResolver(
      EXISTING_CROSS_SECTION_SCHEMA,
    ) as Resolver<ExistingCrossSectionFormValues>,
    defaultValues: existing,
  });

  function continueToProjectDetails() {
    raiseFurthestStep(PATHS.projectDetails);
    navigate(PATHS.projectDetails);
  }

  function saveRightOfWay() {
    void commitField(form, 'street.width', (width) => {
      if (width != null) {
        const rightOfWayFt = normalizeRightOfWayFt(width);
        form.setValue('street.width', rightOfWayFt);
        setExisting((current) => ({
          ...current,
          street: { ...current.street, width: rightOfWayFt },
        }));
        setAlternatives((current) =>
          current.map((alternative) => ({
            ...alternative,
            baseRightOfWayFt: rightOfWayFt,
            street: {
              ...alternative.street,
              width: getAlternativeWidthFt(
                rightOfWayFt,
                alternative.additionalRightOfWayFt,
              ),
            },
          })),
        );
      }
    });
  }

  function saveStreet(street: Street) {
    setExisting((current) => ({ ...current, street }));
  }

  function saveLocation() {
    void commitField(form, 'location', (location) =>
      setExisting((current) => ({ ...current, location })),
    );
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
        onSubmit={form.handleSubmit(continueToProjectDetails)}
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
                min={MIN_RIGHT_OF_WAY_FT}
                max={MAX_RIGHT_OF_WAY_FT}
                inputMode="decimal"
                parse={parseWidthFt}
                committedValue={existing.street.width}
                endAdornment="ft"
                value={field.value}
                invalid={fieldState.invalid}
                error={fieldState.error}
                onChange={field.onChange}
                onBlur={field.onBlur}
                onCommit={saveRightOfWay}
              />
            )}
          />
        </div>
      </form>
      <StreetEditor
        className="mt-6"
        id={existing.id}
        street={existing.street}
        onChange={saveStreet}
      />
      <Controller
        name="location"
        control={form.control}
        render={({ field, fieldState }) => (
          <CrossSectionLocationMap
            value={field.value}
            onChange={(nextLocation) => {
              field.onChange(nextLocation);
              saveLocation();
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
