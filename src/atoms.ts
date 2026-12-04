import { atom } from 'jotai';
import {
  DEFAULT_ALTERNATIVES,
  type AlternativeConfigFormValues,
} from '@/alternativeConfig';
import { DEFAULT_CAPACITY_SCENARIOS, type CapacityScenario } from '@/capacity';
import { DEV_PREFILL, isDevPrefillEnabled } from '@/devPrefill';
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

export const ROADWAY_RIGHT_OF_WAY_FT_ATOM = atom<number | null>(82);

export type CrossSectionLocation = {
  lat: number;
  lng: number;
} | null;

export const CROSS_SECTION_LOCATION_ATOM = atom<CrossSectionLocation>(
  prefill ? { ...DEV_PREFILL.crossSectionLocation } : null,
);

export const MIN_SAFE_DIMENSION_ATOM = atom<MinSafeDimensionState>({
  ...DEFAULT_MIN_SAFE_DIMENSION,
  ...(prefill && DEV_PREFILL.minSafeDimension),
});

export const CAPACITY_SCENARIOS_ATOM = atom<CapacityScenario[]>(
  DEFAULT_CAPACITY_SCENARIOS.map((scenario) => ({ ...scenario })),
);

export const ALTERNATIVES_ATOM = atom<AlternativeConfigFormValues[]>(
  DEFAULT_ALTERNATIVES.map((alternative) => ({ ...alternative })),
);

export const ACTIVE_ALTERNATIVE_ID_ATOM = atom<string>(
  DEFAULT_ALTERNATIVES[0].id,
);

export const FURTHEST_STEP_INDEX_ATOM = atom(0);
