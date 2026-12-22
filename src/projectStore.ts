import type { createStore } from 'jotai';
import {
  ACTIVE_ALTERNATIVE_ID_ATOM,
  ALTERNATIVES_ATOM,
  CAPACITY_SCENARIOS_ATOM,
  CREATED_AT_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  FURTHEST_STEP_INDEX_ATOM,
  MIN_SAFE_DIMENSION_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { PATHS } from '@/paths';
import { buildProject, createDefaultProject, type Project } from '@/project';
import { getStepIndex } from '@/steps';

type Store = ReturnType<typeof createStore>;

export function getStoredProject(store: Store): Project {
  return buildProject({
    projectDetails: store.get(PROJECT_DETAILS_ATOM),
    existing: store.get(EXISTING_CROSS_SECTION_ATOM),
    minSafeDimension: store.get(MIN_SAFE_DIMENSION_ATOM),
    alternatives: store.get(ALTERNATIVES_ATOM),
    capacityScenarios: store.get(CAPACITY_SCENARIOS_ATOM),
  });
}

export function replaceStoredProject(
  store: Store,
  project: Project,
  furthestStepIndex: number,
  createdAt: string | null = store.get(CREATED_AT_ATOM),
) {
  store.set(PROJECT_DETAILS_ATOM, project.projectDetails);
  store.set(EXISTING_CROSS_SECTION_ATOM, project.existing);
  store.set(MIN_SAFE_DIMENSION_ATOM, project.minSafeDimension);
  store.set(ALTERNATIVES_ATOM, project.alternatives);
  store.set(CAPACITY_SCENARIOS_ATOM, project.capacityScenarios);
  store.set(ACTIVE_ALTERNATIVE_ID_ATOM, project.alternatives[0]?.id ?? null);
  store.set(FURTHEST_STEP_INDEX_ATOM, furthestStepIndex);
  store.set(CREATED_AT_ATOM, createdAt);
}

// Clears every stored analysis value and opens a blank project at the first
// step, with a new created-on date.
export function startNewAnalysis(store: Store) {
  replaceStoredProject(
    store,
    createDefaultProject(),
    getStepIndex(PATHS.existingCrossSection),
    new Date().toISOString(),
  );
}
