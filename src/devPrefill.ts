import type { CrossSectionLocation } from '@/atoms';
import type { MinSafeDimensionState } from '@/minSafeDimension';
import type { ProjectDetailsFormValues } from '@/projectDetails';

// Values for required form fields that have no default, so a developer or
// agent running `npm run dev` can click through every step without filling
// forms. Switched on by .env.development; off in tests and production
// builds. See docs/decisions/0001.

export function isDevPrefillEnabled(
  env: Pick<ImportMetaEnv, 'MODE' | 'VITE_PREFILL_FORMS'> = import.meta.env,
): boolean {
  return env.MODE === 'development' && env.VITE_PREFILL_FORMS === 'true';
}

export const DEV_PREFILL = {
  projectDetails: {
    existingLandUseContext: 'suburban',
    plannedLandUseContext: 'urban',
    roadwayFunction: 'access',
    postedSpeedLimitMph: 25,
    averageDailyTraffic: 6000,
    canMoveCurbLines: false,
    isFreightCorridor: false,
    isBusCorridor: false,
    goals: {
      safety: true,
      economic: true,
      environmental: true,
      accessToDestinations: true,
      modeShift: false,
    },
  },
  crossSectionLocation: { lat: 42.3601, lng: -71.0589 },
  minSafeDimension: { selectedOption: 'reduceSpeedsAddSharrows' },
} satisfies {
  projectDetails: Partial<ProjectDetailsFormValues>;
  crossSectionLocation: CrossSectionLocation;
  minSafeDimension: MinSafeDimensionState;
};
