import { atom } from 'jotai';
import {
  createAlternativeCrossSection,
  type AlternativeCrossSectionFormValues,
} from '@/alternativeCrossSection';
import { defaultCapacityScenarios, type CapacityScenario } from '@/capacity';
import { createDefaultStreet } from '@/defaultStreet';
import { devPrefill, isDevPrefillEnabled } from '@/devPrefill';
import {
  createExistingCrossSection,
  type ExistingCrossSectionFormValues,
} from '@/existingCrossSection';
import {
  defaultMinSafeDimension,
  type MinSafeDimensionState,
} from '@/minSafeDimension';
import {
  defaultProjectDetails,
  type ProjectDetailsFormValues,
} from '@/projectDetails';

const prefill = isDevPrefillEnabled();

export const projectDetailsAtom = atom<ProjectDetailsFormValues>({
  ...defaultProjectDetails,
  ...(prefill && devPrefill.projectDetails),
  goals: { ...defaultProjectDetails.goals },
});

export type CrossSectionLocation = {
  lat: number;
  lng: number;
} | null;

const defaultStreet = createDefaultStreet();

export const existingCrossSectionAtom = atom<ExistingCrossSectionFormValues>({
  ...createExistingCrossSection(defaultStreet),
  location: prefill ? { ...devPrefill.crossSectionLocation } : null,
});

export const minSafeDimensionAtom = atom<MinSafeDimensionState>({
  ...defaultMinSafeDimension,
  ...(prefill && devPrefill.minSafeDimension),
});

export const capacityScenariosAtom = atom<CapacityScenario[]>(
  defaultCapacityScenarios.map((scenario) => ({ ...scenario })),
);

const defaultAlternative = createAlternativeCrossSection(
  'Alternative 1',
  defaultStreet,
);

export const alternativesAtom = atom<AlternativeCrossSectionFormValues[]>([
  defaultAlternative,
]);

export const activeAlternativeIdAtom = atom<string>(defaultAlternative.id);

export const furthestStepIndexAtom = atom(0);
