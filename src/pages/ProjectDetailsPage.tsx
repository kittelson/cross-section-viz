import { zodResolver } from '@hookform/resolvers/zod';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
  Controller,
  useForm,
  type FieldPath,
  type Resolver,
} from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
  createAlternativeCrossSection,
  getNextAlternativeName,
} from '@/alternativeCrossSection';
import {
  ACTIVE_ALTERNATIVE_ID_ATOM,
  ALTERNATIVES_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { BottomNavButtons } from '@/components/BottomNavButtons';
import { Button } from '@/components/ui/button';
import { CheckboxField } from '@/components/ui/checkbox-field';
import { FieldGroup, FieldLegend, FieldSet } from '@/components/ui/field';
import { NumberField } from '@/components/ui/number-field';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { YesNoField } from '@/components/ui/yes-no-field';
import { commitField, setValueAtPath } from '@/commitField';
import { PATHS } from '@/paths';
import { useRaiseFurthestStep } from '@/useRaiseFurthestStep';
import {
  DEFAULT_PROJECT_DETAILS,
  INTERSECTION_TYPE_OPTIONS,
  LAND_USE_CONTEXT_OPTIONS,
  PROJECT_DETAILS_SCHEMA,
  PROJECT_GOAL_OPTIONS,
  ROADWAY_FUNCTION_OPTIONS,
  type ProjectDetailsFormValues,
} from '@/projectDetails';
import { InfoTooltip } from '@/components/InfoTooltip';

export function ProjectDetailsPage() {
  const [projectDetails, setProjectDetails] = useAtom(PROJECT_DETAILS_ATOM);
  const existingStreet = useAtomValue(EXISTING_CROSS_SECTION_ATOM).street;
  const [alternatives, setAlternatives] = useAtom(ALTERNATIVES_ATOM);
  const setActiveAlternativeId = useSetAtom(ACTIVE_ALTERNATIVE_ID_ATOM);
  const navigate = useNavigate();
  const raiseFurthestStep = useRaiseFurthestStep();

  const form = useForm<ProjectDetailsFormValues>({
    resolver: zodResolver(
      PROJECT_DETAILS_SCHEMA,
    ) as Resolver<ProjectDetailsFormValues>,
    defaultValues: projectDetails,
  });

  function saveField(name: FieldPath<ProjectDetailsFormValues>) {
    void commitField(form, name, (value) =>
      setProjectDetails((current) => setValueAtPath(current, name, value)),
    );
  }

  function continueToMinSafeDimension(values: ProjectDetailsFormValues) {
    addFirstAlternative(values);
    raiseFurthestStep(PATHS.minSafeDimension);
    navigate(PATHS.minSafeDimension);
  }

  // Alternative 1 copies the existing street and takes its goal speed and ADT
  // from project details, so it is added on Continue.
  function addFirstAlternative(values: ProjectDetailsFormValues) {
    if (alternatives.length > 0) {
      return;
    }
    const first = createAlternativeCrossSection(
      getNextAlternativeName(alternatives),
      existingStreet,
      values,
    );
    setAlternatives([first]);
    setActiveAlternativeId(first.id);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-semibold tracking-tight">Project Details</h1>
      <p className="mt-2 text-muted-foreground">
        Enter project information and goals.
      </p>

      <form
        className="mt-8"
        onSubmit={form.handleSubmit(continueToMinSafeDimension)}
        noValidate
      >
        <FieldGroup className="gap-10">
          <FieldSet>
            <FieldLegend>Basic Project Information</FieldLegend>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Controller
                name="community"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextField
                    name={field.name}
                    label="Community"
                    placeholder="Anywhere, USA"
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    onChange={field.onChange}
                    onCommit={() => saveField('community')}
                  />
                )}
              />
              <Controller
                name="roadwayName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextField
                    name={field.name}
                    label="Roadway Name"
                    placeholder="Main Street"
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    onChange={field.onChange}
                    onCommit={() => saveField('roadwayName')}
                  />
                )}
              />
              <Controller
                name="projectExtents"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextField
                    name={field.name}
                    label="Project Extents"
                    placeholder="1st Avenue to 6th Avenue"
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    onChange={field.onChange}
                    onCommit={() => saveField('projectExtents')}
                  />
                )}
              />
              <Controller
                name="corridorLengthMiles"
                control={form.control}
                render={({ field, fieldState }) => (
                  <NumberField
                    name={field.name}
                    label="Project Corridor Length"
                    endAdornment="miles"
                    placeholder="0.5"
                    inputMode="decimal"
                    step="any"
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    onChange={field.onChange}
                    onCommit={() => saveField('corridorLengthMiles')}
                  />
                )}
              />
            </div>
          </FieldSet>

          <FieldSet>
            <FieldLegend>Project Details</FieldLegend>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Controller
                name="canMoveCurbLines"
                control={form.control}
                render={({ field, fieldState }) => (
                  <YesNoField
                    name={field.name}
                    label="Can you move curb lines?"
                    tooltip="Can you move curb lines (reconstruction) or must you stay within the existing curb lines (repaving)?"
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    onChange={(value) => {
                      field.onChange(value);
                      saveField('canMoveCurbLines');
                    }}
                  />
                )}
              />
              <Controller
                name="isFreightCorridor"
                control={form.control}
                render={({ field, fieldState }) => (
                  <YesNoField
                    name={field.name}
                    label="Is this a freight corridor?"
                    tooltip="Used to adjust lane widths. Click on freight cell for further definition."
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    onChange={(value) => {
                      field.onChange(value);
                      saveField('isFreightCorridor');
                    }}
                  />
                )}
              />
              <Controller
                name="isBusCorridor"
                control={form.control}
                render={({ field, fieldState }) => (
                  <YesNoField
                    name={field.name}
                    label="Is there frequent bus activity on this corridor?"
                    tooltip="Used to adjust lane widths. Click on bus cell for further definition."
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    onChange={(value) => {
                      field.onChange(value);
                      saveField('isBusCorridor');
                    }}
                  />
                )}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                name="existingLandUseContext"
                control={form.control}
                render={({ field, fieldState }) => (
                  <SelectField
                    name={field.name}
                    label="What is the existing land use context?"
                    tooltip="Refer to Guidebook Chapter 3 for a discussion of applicable land use contexts. This entry is provided for reference but is not used in tool calculations."
                    placeholder="Select a land use context"
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    options={LAND_USE_CONTEXT_OPTIONS}
                    onValueChange={(value) => {
                      field.onChange(value);
                      saveField('existingLandUseContext');
                    }}
                  />
                )}
              />
              <Controller
                name="roadwayFunction"
                control={form.control}
                render={({ field, fieldState }) => (
                  <SelectField
                    name={field.name}
                    label="What is the desired function of the road?"
                    tooltip="Refer to Guidebook Chapter 5 for a discussion on roadway primary function. This selection will not affect minimum safe dimension recommendations but will prompt you to consider appropriate design decisions (e.g., speeds)."
                    placeholder="Select a roadway function"
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    options={ROADWAY_FUNCTION_OPTIONS}
                    onValueChange={(value) => {
                      field.onChange(value);
                      saveField('roadwayFunction');
                    }}
                  />
                )}
              />
              <Controller
                name="plannedLandUseContext"
                control={form.control}
                render={({ field, fieldState }) => (
                  <SelectField
                    name={field.name}
                    label="What is the planned land use context?"
                    tooltip="Refer to Guidebook Chapter 3 for a discussion of applicable land use contexts. This entry is used to provide minimum safe recommendations regarding pedestrian facilities."
                    placeholder="Select a land use context"
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    options={LAND_USE_CONTEXT_OPTIONS}
                    onValueChange={(value) => {
                      field.onChange(value);
                      saveField('plannedLandUseContext');
                    }}
                  />
                )}
              />
              <Controller
                name="downstreamIntersectionType"
                control={form.control}
                render={({ field, fieldState }) => (
                  <SelectField
                    name={field.name}
                    label="What is the controlling downstream intersection type?"
                    placeholder="Select an intersection type"
                    value={field.value}
                    invalid={fieldState.invalid}
                    error={fieldState.error}
                    options={INTERSECTION_TYPE_OPTIONS}
                    onValueChange={(value) => {
                      field.onChange(value);
                      saveField('downstreamIntersectionType');
                    }}
                  />
                )}
              />
            </div>
          </FieldSet>

          <div className="grid gap-10 lg:grid-cols-2">
            <FieldSet>
              <FieldLegend>Existing Condition & Data</FieldLegend>
              <div className="grid gap-4">
                <Controller
                  name="postedSpeedLimitMph"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <NumberField
                      name={field.name}
                      label="What is the posted speed limit?"
                      endAdornment="mph"
                      placeholder="30"
                      value={field.value}
                      invalid={fieldState.invalid}
                      error={fieldState.error}
                      onChange={field.onChange}
                      onCommit={() => saveField('postedSpeedLimitMph')}
                    />
                  )}
                />
                <Controller
                  name="percentileSpeed85Mph"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <NumberField
                      name={field.name}
                      label="What is the 85th percentile speed (if known)?"
                      endAdornment="mph"
                      placeholder="32"
                      inputMode="decimal"
                      value={field.value}
                      invalid={fieldState.invalid}
                      error={fieldState.error}
                      onChange={field.onChange}
                      onCommit={() => saveField('percentileSpeed85Mph')}
                    />
                  )}
                />
                <Controller
                  name="averageDailyTraffic"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <NumberField
                      name={field.name}
                      label="What is the average daily traffic?"
                      endAdornment="vehicles per day"
                      placeholder="6000"
                      value={field.value}
                      invalid={fieldState.invalid}
                      error={fieldState.error}
                      onChange={field.onChange}
                      onCommit={() => saveField('averageDailyTraffic')}
                    />
                  )}
                />
              </div>
            </FieldSet>

            <FieldSet>
              <div className="flex items-center gap-2">
                <FieldLegend className="mb-0">Project Goals</FieldLegend>
                <InfoTooltip label="Project Goals">
                  The tool uses your project goals to suggest helpful cross
                  section changes in later steps.
                </InfoTooltip>
              </div>
              <p className="text-sm text-muted-foreground">
                Do project goals include any of the following outcomes?
              </p>
              <div className="grid gap-3">
                {PROJECT_GOAL_OPTIONS.map((goal) => (
                  <Controller
                    key={goal.name}
                    name={`goals.${goal.name}`}
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <CheckboxField
                        name={field.name}
                        label={goal.label}
                        description={goal.description}
                        value={field.value}
                        invalid={fieldState.invalid}
                        error={fieldState.error}
                        className="rounded-lg border p-2 hover:bg-muted/50"
                        onChange={(value) => {
                          field.onChange(value);
                          saveField(`goals.${goal.name}`);
                        }}
                      />
                    )}
                  />
                ))}
              </div>
            </FieldSet>
          </div>
        </FieldGroup>

        <div className="mt-8">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              form.reset(DEFAULT_PROJECT_DETAILS);
              setProjectDetails({
                ...DEFAULT_PROJECT_DETAILS,
                goals: { ...DEFAULT_PROJECT_DETAILS.goals },
              });
            }}
          >
            Reset
          </Button>
        </div>
        <BottomNavButtons backTo={PATHS.existingCrossSection} continueSubmit />
      </form>
    </div>
  );
}
