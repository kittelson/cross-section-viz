import { useAtomValue, useStore } from 'jotai';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ALTERNATIVES_ATOM,
  CAPACITY_SCENARIOS_ATOM,
  CREATED_AT_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  FURTHEST_STEP_INDEX_ATOM,
  MIN_SAFE_DIMENSION_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { ActiveAnalysisCard } from '@/components/ActiveAnalysisCard';
import { BlueLink } from '@/components/BlueLink';
import { ImportAnalysisDialog } from '@/components/ImportAnalysisDialog';
import { LearnMoreSection } from '@/components/LearnMoreSection';
import { NewAnalysisDialog } from '@/components/NewAnalysisDialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { PATHS } from '@/paths';
import { buildProject, hasActiveAnalysis } from '@/project';
import { startNewAnalysis } from '@/projectStore';
import { STEPS } from '@/steps';

const primaryActionClassName = 'h-12 px-6 text-base';

export function HomePage() {
  const store = useStore();
  const navigate = useNavigate();
  const projectDetails = useAtomValue(PROJECT_DETAILS_ATOM);
  const existing = useAtomValue(EXISTING_CROSS_SECTION_ATOM);
  const minSafeDimension = useAtomValue(MIN_SAFE_DIMENSION_ATOM);
  const alternatives = useAtomValue(ALTERNATIVES_ATOM);
  const capacityScenarios = useAtomValue(CAPACITY_SCENARIOS_ATOM);
  const furthestStepIndex = useAtomValue(FURTHEST_STEP_INDEX_ATOM);
  const createdAt = useAtomValue(CREATED_AT_ATOM);
  const [isNewAnalysisDialogOpen, setIsNewAnalysisDialogOpen] = useState(false);

  const project = buildProject({
    projectDetails,
    existing,
    minSafeDimension,
    alternatives,
    capacityScenarios,
  });
  const isAnalysisActive = hasActiveAnalysis(project, furthestStepIndex);
  const activeStepIndex = Math.max(furthestStepIndex, 1);
  const activeStep = STEPS[activeStepIndex] ?? STEPS[1];

  function startBlankAnalysis() {
    startNewAnalysis(store);
    setIsNewAnalysisDialogOpen(false);
    navigate(PATHS.existingCrossSection);
  }

  function requestNewAnalysis() {
    if (isAnalysisActive) {
      setIsNewAnalysisDialogOpen(true);
      return;
    }
    startBlankAnalysis();
  }

  function continueAnalysis() {
    navigate(activeStep.to);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <section
        className={cn(
          'flex flex-col py-10 sm:py-16',
          isAnalysisActive
            ? 'justify-start'
            : 'min-h-[min(32rem,calc(100svh-12rem))] justify-center',
        )}
      >
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          MassDOT Cross-Section Reallocation Tool
        </h1>
        <div className="mt-4 max-w-2xl space-y-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          <p>
            Design roadway alternatives using{' '}
            <BlueLink
              href="https://streetmix.net"
              target="_blank"
              rel="noreferrer"
            >
              StreetMix
            </BlueLink>{' '}
            and compare their impacts.
          </p>
        </div>
        {isAnalysisActive && (
          <div className="mt-10 flex flex-col gap-2">
            <div className="text-sm text-muted-foreground">Active Analysis</div>
            <ActiveAnalysisCard
              community={projectDetails.community}
              roadwayName={projectDetails.roadwayName}
              street={existing.street}
              alternativeCount={alternatives.length}
              createdAt={createdAt}
              onContinue={continueAnalysis}
            />
          </div>
        )}
        <div className="mt-10 flex flex-wrap gap-4">
          <Button
            type="button"
            size="lg"
            variant={isAnalysisActive ? 'outline' : 'default'}
            className={primaryActionClassName}
            onClick={requestNewAnalysis}
          >
            New Analysis
          </Button>
          <ImportAnalysisDialog
            triggerSize="lg"
            triggerClassName={primaryActionClassName}
          />
        </div>
        <NewAnalysisDialog
          isOpen={isNewAnalysisDialogOpen}
          onOpenChange={setIsNewAnalysisDialogOpen}
          onConfirm={startBlankAnalysis}
        />
      </section>

      <LearnMoreSection />
    </div>
  );
}
