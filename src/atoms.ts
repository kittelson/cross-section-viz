import { atom } from 'jotai';
import {
  defaultAlternatives,
  type AlternativeCrossSectionFormValues,
} from '@/alternativeCrossSection';
import { defaultCapacityScenarios, type CapacityScenario } from '@/capacity';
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

export const existingCrossSectionAtom = atom<ExistingCrossSectionFormValues>({
  ...createExistingCrossSection(),
  location: prefill ? { ...devPrefill.crossSectionLocation } : null,
});

export const minSafeDimensionAtom = atom<MinSafeDimensionState>({
  ...defaultMinSafeDimension,
  ...(prefill && devPrefill.minSafeDimension),
});

export const capacityScenariosAtom = atom<CapacityScenario[]>(
  defaultCapacityScenarios.map((scenario) => ({ ...scenario })),
);

export const alternativesAtom = atom<AlternativeCrossSectionFormValues[]>(
  defaultAlternatives.map((alternative) => ({ ...alternative })),
);

export const activeAlternativeIdAtom = atom<string>(defaultAlternatives[0].id);

export const furthestStepIndexAtom = atom(0);
