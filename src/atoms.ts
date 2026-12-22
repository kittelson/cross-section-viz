import { atomWithStorage, createJSONStorage } from 'jotai/utils';
import type { AlternativeCrossSectionFormValues } from '@/alternativeCrossSection';
import type { CapacityScenario } from '@/capacity';
import type { ExistingCrossSection } from '@/existingCrossSection';
import type { MinSafeDimensionState } from '@/minSafeDimension';
import type { ProjectDetailsFormValues } from '@/projectDetails';
import { createDefaultProject } from '@/project';

const STORAGE_KEY_PREFIX = 'crossSectionViz.';

// Stored values are not checked when read.
function createSessionAtom<Value>(key: string, initialValue: Value) {
  return atomWithStorage<Value>(
    STORAGE_KEY_PREFIX + key,
    initialValue,
    createJSONStorage<Value>(() => sessionStorage),
    { getOnInit: true },
  );
}

const defaultProject = createDefaultProject();

export type CrossSectionLocation = {
  lat: number;
  lng: number;
} | null;

export const PROJECT_DETAILS_ATOM = createSessionAtom<ProjectDetailsFormValues>(
  'projectDetails',
  defaultProject.projectDetails,
);

export const EXISTING_CROSS_SECTION_ATOM =
  createSessionAtom<ExistingCrossSection>('existing', defaultProject.existing);

export const MIN_SAFE_DIMENSION_ATOM = createSessionAtom<MinSafeDimensionState>(
  'minSafeDimension',
  defaultProject.minSafeDimension,
);

export const CAPACITY_SCENARIOS_ATOM = createSessionAtom<CapacityScenario[]>(
  'capacityScenarios',
  defaultProject.capacityScenarios,
);

export const ALTERNATIVES_ATOM = createSessionAtom<
  AlternativeCrossSectionFormValues[]
>('alternatives', defaultProject.alternatives);

export const ACTIVE_ALTERNATIVE_ID_ATOM = createSessionAtom<string | null>(
  'activeAlternativeId',
  null,
);

export const FURTHEST_STEP_INDEX_ATOM = createSessionAtom(
  'furthestStepIndex',
  0,
);

export const CREATED_AT_ATOM = createSessionAtom<string | null>(
  'createdAt',
  null,
);
