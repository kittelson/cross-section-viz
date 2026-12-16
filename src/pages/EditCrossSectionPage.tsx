import { useAtom, useAtomValue } from 'jotai';
import { Plus } from 'lucide-react';
import { useCallback, useState, type MouseEvent } from 'react';
import {
  ALTERNATIVE_CROSS_SECTION_SCHEMA,
  createAlternativeCrossSection,
  getNextAlternativeName,
  type AlternativeCrossSectionFormValues,
} from '@/alternativeCrossSection';
import {
  ACTIVE_ALTERNATIVE_ID_ATOM,
  ALTERNATIVES_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  MIN_SAFE_DIMENSION_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { AlternativeCrossSectionForm } from '@/components/AlternativeCrossSectionForm';
import { BottomNavButtons } from '@/components/BottomNavButtons';
import { SuggestedEditsGrid } from '@/components/SuggestedEditsGrid';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PATHS } from '@/paths';
import { useRaiseFurthestStep } from '@/useRaiseFurthestStep';
import {
  isRowSmallerThanMinSafeDimension,
  MIN_SAFE_DIMENSION_IDEAS,
} from '@/minSafeDimension';

export function EditCrossSectionPage() {
  const raiseFurthestStep = useRaiseFurthestStep();
  const projectDetails = useAtomValue(PROJECT_DETAILS_ATOM);
  const existingStreet = useAtomValue(EXISTING_CROSS_SECTION_ATOM).street;
  const [alternatives, setAlternatives] = useAtom(ALTERNATIVES_ATOM);
  const rightOfWayFt = existingStreet.width;
  const { selectedOption } = useAtomValue(MIN_SAFE_DIMENSION_ATOM);
  const [activeAlternativeId, setActiveAlternativeId] = useAtom(
    ACTIVE_ALTERNATIVE_ID_ATOM,
  );
  const activeAlternative =
    alternatives.find(
      (alternative) => alternative.id === activeAlternativeId,
    ) ?? alternatives[0];
  const selectedMinSafeIdea = MIN_SAFE_DIMENSION_IDEAS.find(
    (idea) => idea.value === selectedOption,
  );

  const [validateRequest, setValidateRequest] = useState({ id: '', count: 0 });

  function saveAlternative(
    id: string,
    changes: Partial<AlternativeCrossSectionFormValues>,
  ) {
    setAlternatives((current) =>
      current.map((alternative) =>
        alternative.id === id ? { ...alternative, ...changes } : alternative,
      ),
    );
  }

  function continueToOutput(event: MouseEvent) {
    const invalid = alternatives.find(
      (alternative) =>
        !ALTERNATIVE_CROSS_SECTION_SCHEMA.safeParse(alternative).success,
    );
    if (invalid) {
      event.preventDefault();
      setActiveAlternativeId(invalid.id);
      setValidateRequest((current) => ({
        id: invalid.id,
        count: current.count + 1,
      }));
      return;
    }
    raiseFurthestStep(PATHS.output);
  }

  function addAlternative() {
    const next = createAlternativeCrossSection(
      getNextAlternativeName(alternatives),
      existingStreet,
      projectDetails,
    );
    setAlternatives((current) => [...current, next]);
    setActiveAlternativeId(next.id);
  }

  const deleteAlternative = useCallback(
    (id: string) => {
      if (window.confirm('Are you sure you want to delete this alternative?')) {
        setAlternatives((current) =>
          current.filter((alternative) => alternative.id !== id),
        );
      }
    },
    [setAlternatives],
  );

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">
          Edit Cross Section
        </h1>
        {isRowSmallerThanMinSafeDimension(rightOfWayFt) &&
        selectedMinSafeIdea ? (
          <div className="text-right">
            <p className="text-xs text-muted-foreground">
              Min. safe dimension idea
            </p>
            <span className="mt-1 inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-sm font-medium">
              {selectedMinSafeIdea.label}
            </span>
          </div>
        ) : null}
      </div>
      <p className="mt-3 text-muted-foreground">
        Add alternatives and customize their cross sections using the given
        cross section elements. Enter AADT, target speed and other inputs to
        reflect future conditions.
      </p>
      <Tabs
        value={activeAlternative?.id}
        onValueChange={setActiveAlternativeId}
        className="mt-5 gap-0"
      >
        <div className="flex flex-wrap items-center gap-2">
          <TabsList variant="line" className="h-auto flex-wrap">
            {alternatives.map((alternative) => (
              <TabsTrigger key={alternative.id} value={alternative.id}>
                {alternative.alternativeName}
              </TabsTrigger>
            ))}
          </TabsList>
          <Button
            type="button"
            variant="outline"
            aria-label="Add alternative"
            onClick={addAlternative}
          >
            Add Alternative <Plus className="ml-2 h-4 w-4" />
          </Button>
        </div>
        {alternatives.length === 0 && (
          <p className="mt-1 rounded-lg border bg-muted/30 p-6 text-center text-muted-foreground">
            No alternatives yet. Add an alternative to start from a copy of the
            existing cross section.
          </p>
        )}
        {alternatives.map((alternative) => (
          <TabsContent
            key={alternative.id}
            value={alternative.id}
            className="mt-1 space-y-3 rounded-lg border bg-muted/30 p-3"
          >
            <AlternativeCrossSectionForm
              value={alternative}
              validateCount={
                validateRequest.id === alternative.id
                  ? validateRequest.count
                  : 0
              }
              onCommit={(changes) => saveAlternative(alternative.id, changes)}
              onDelete={() => deleteAlternative(alternative.id)}
            />
          </TabsContent>
        ))}
      </Tabs>
      <SuggestedEditsGrid />
      <BottomNavButtons
        backTo={PATHS.minSafeDimension}
        continueTo={PATHS.output}
        onContinueClick={continueToOutput}
      />
    </div>
  );
}
