import { atom } from 'jotai';
import {
  createAlternativeCrossSection,
  type AlternativeCrossSectionFormValues,
} from '@/alternativeCrossSection';
import { DEFAULT_CAPACITY_SCENARIOS, type CapacityScenario } from '@/capacity';
import { createDefaultStreet } from '@/defaultStreet';
import { DEV_PREFILL, isDevPrefillEnabled } from '@/devPrefill';
import {
  createExistingCrossSection,
  type ExistingCrossSectionFormValues,
} from '@/existingCrossSection';
import {
  DEFAULT_MIN_SAFE_DIMENSION,
  type MinSafeDimensionState,
} from '@/minSafeDimension';
import {
  DEFAULT_PROJECT_DETAILS,
  type ProjectDetailsFormValues,
} from '@/projectDetails';

const prefill = isDevPrefillEnabled();

export const PROJECT_DETAILS_ATOM = atom<ProjectDetailsFormValues>({
  ...DEFAULT_PROJECT_DETAILS,
  ...(prefill && DEV_PREFILL.projectDetails),
  goals: { ...DEFAULT_PROJECT_DETAILS.goals },
});

export type CrossSectionLocation = {
  lat: number;
  lng: number;
} | null;

const defaultStreet = createDefaultStreet();

export const EXISTING_CROSS_SECTION_ATOM = atom<ExistingCrossSectionFormValues>(
  {
    ...createExistingCrossSection(defaultStreet),
    location: prefill ? { ...DEV_PREFILL.crossSectionLocation } : null,
  },
);

export const MIN_SAFE_DIMENSION_ATOM = atom<MinSafeDimensionState>({
  ...DEFAULT_MIN_SAFE_DIMENSION,
  ...(prefill && DEV_PREFILL.minSafeDimension),
});

export const CAPACITY_SCENARIOS_ATOM = atom<CapacityScenario[]>(
  DEFAULT_CAPACITY_SCENARIOS.map((scenario) => ({ ...scenario })),
);

const defaultAlternative = createAlternativeCrossSection(
  'Alternative 1',
  defaultStreet,
);

export const ALTERNATIVES_ATOM = atom<AlternativeCrossSectionFormValues[]>([
  defaultAlternative,
]);

export const ACTIVE_ALTERNATIVE_ID_ATOM = atom<string>(defaultAlternative.id);

export const FURTHEST_STEP_INDEX_ATOM = atom(0);
