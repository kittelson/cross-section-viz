import { useAtom, useAtomValue } from 'jotai';
import { Plus } from 'lucide-react';
import { useCallback } from 'react';
import {
  createAlternativeConfig,
  getNextAlternativeName,
  type AlternativeConfigFormValues,
} from '@/alternativeConfig';
import {
  ACTIVE_ALTERNATIVE_ID_ATOM,
  ALTERNATIVES_ATOM,
  MIN_SAFE_DIMENSION_ATOM,
  PROJECT_DETAILS_ATOM,
  ROADWAY_RIGHT_OF_WAY_FT_ATOM,
} from '@/atoms';
import { AlternativeConfigForm } from '@/components/AlternativeConfigForm';
import { BottomNavButtons } from '@/components/BottomNavButtons';
import { SuggestedEditsGrid } from '@/components/SuggestedEditsGrid';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PATHS } from '@/paths';
import {
  isRowSmallerThanMinSafeDimension,
  MIN_SAFE_DIMENSION_IDEAS,
} from '@/minSafeDimension';

export function EditCrossSectionPage() {
  const projectDetails = useAtomValue(PROJECT_DETAILS_ATOM);
  const [alternatives, setAlternatives] = useAtom(ALTERNATIVES_ATOM);
  const rightOfWayFt = useAtomValue(ROADWAY_RIGHT_OF_WAY_FT_ATOM);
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

  const updateAlternative = useCallback(
    (next: AlternativeConfigFormValues) => {
      setAlternatives((current) =>
        current.map((alternative) =>
          alternative.id === next.id ? next : alternative,
        ),
      );
    },
    [setAlternatives],
  );

  function addAlternative() {
    const next = createAlternativeConfig(
      getNextAlternativeName(alternatives),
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
        {alternatives.map((alternative) => (
          <TabsContent
            key={alternative.id}
            value={alternative.id}
            className="mt-1 space-y-3 rounded-lg border bg-muted/30 p-3"
          >
            <AlternativeConfigForm
              value={alternative}
              onChange={updateAlternative}
              onDelete={() => deleteAlternative(alternative.id)}
            />
          </TabsContent>
        ))}
      </Tabs>
      <SuggestedEditsGrid />
      <BottomNavButtons
        backTo={PATHS.minSafeDimension}
        continueTo={PATHS.output}
      />
    </div>
  );
}
