import { z } from 'zod';

export const LAND_USE_CONTEXT_VALUES = [
  'rural',
  'ruralTown',
  'suburban',
  'urban',
  'urbanCore',
] as const;

export const ROADWAY_FUNCTION_VALUES = ['access', 'distributor'] as const;

export const LAND_USE_CONTEXT_OPTIONS = [
  { value: 'rural', label: 'Rural' },
  { value: 'ruralTown', label: 'Rural Town' },
  { value: 'suburban', label: 'Suburban' },
  { value: 'urban', label: 'Urban' },
  { value: 'urbanCore', label: 'Urban Core' },
] as const;

export const ROADWAY_FUNCTION_OPTIONS = [
  { value: 'access', label: 'Access' },
  { value: 'distributor', label: 'Distributor' },
] as const;

export const PROJECT_GOAL_OPTIONS = [
  {
    name: 'safety',
    label: 'Safety',
    description:
      'Improve perceived comfort and lower crash risk for all roadway users.',
  },
  {
    name: 'economic',
    label: 'Economic',
    description:
      'Increase local business activity, property value, and overall economic vitality.',
  },
  {
    name: 'environmental',
    label: 'Environmental',
    description:
      'Improve outcomes for air quality, emissions, energy use, stormwater runoff, and urban heat.',
  },
  {
    name: 'accessToDestinations',
    label: 'Access to destinations',
    description:
      'Improve how safely and conveniently people of all ages, abilities, and incomes can reach jobs, services, and community resources.',
  },
  {
    name: 'modeShift',
    label: 'Mode Shift',
    description:
      'Encourage travel by walking, bicycling, and transit instead of driving.',
  },
] as const;

export const PROJECT_DETAILS_SCHEMA = z.object({
  community: z.string(),
  roadwayName: z.string(),
  projectExtents: z.string(),
  corridorLengthMiles: z
    .number({ error: 'Enter the project corridor length.' })
    .min(0)
    .optional(),
  canMoveCurbLines: z.boolean({
    error: 'Select whether curb lines can move.',
  }),
  isFreightCorridor: z.boolean({
    error: 'Select whether this is a freight corridor.',
  }),
  isBusCorridor: z.boolean({
    error: 'Select whether there is frequent bus activity.',
  }),
  existingLandUseContext: z.enum(LAND_USE_CONTEXT_VALUES, {
    error: 'Select the existing land use context.',
  }),
  plannedLandUseContext: z.enum(LAND_USE_CONTEXT_VALUES, {
    error: 'Select the planned land use context.',
  }),
  roadwayFunction: z.enum(ROADWAY_FUNCTION_VALUES, {
    error: 'Select the desired function of the road.',
  }),
  postedSpeedLimitMph: z
    .number({ error: 'Enter a posted speed limit.' })
    .int({ error: 'Speed limit must be a whole number.' })
    .min(5, { error: 'Speed limit must be at least 5 mph.' })
    .max(90, { error: 'Speed limit must be at most 90 mph.' }),
  percentileSpeed85Mph: z
    .number({ error: 'Enter a valid 85th percentile speed.' })
    .min(0, { error: '85th percentile speed must be at least 0.' })
    .nullish(),
  averageDailyTraffic: z
    .number({ error: 'Enter an average daily traffic.' })
    .int({ error: 'Average daily traffic must be a whole number.' })
    .min(0)
    .max(1000000),
  goals: z.object({
    safety: z.boolean(),
    economic: z.boolean(),
    environmental: z.boolean(),
    accessToDestinations: z.boolean(),
    modeShift: z.boolean(),
  }),
});

export type ProjectDetails = z.infer<typeof PROJECT_DETAILS_SCHEMA>;

export type ProjectDetailsFormValues = Omit<
  ProjectDetails,
  | 'existingLandUseContext'
  | 'plannedLandUseContext'
  | 'roadwayFunction'
  | 'postedSpeedLimitMph'
  | 'averageDailyTraffic'
  | 'canMoveCurbLines'
  | 'isFreightCorridor'
  | 'isBusCorridor'
> & {
  existingLandUseContext: ProjectDetails['existingLandUseContext'] | '';
  plannedLandUseContext: ProjectDetails['plannedLandUseContext'] | '';
  roadwayFunction: ProjectDetails['roadwayFunction'] | '';
  postedSpeedLimitMph?: number | null;
  averageDailyTraffic?: number | null;
  canMoveCurbLines?: boolean | null;
  isFreightCorridor?: boolean | null;
  isBusCorridor?: boolean | null;
};

export const DEFAULT_PROJECT_DETAILS: ProjectDetailsFormValues = {
  community: '',
  roadwayName: '',
  projectExtents: '',
  corridorLengthMiles: undefined,
  canMoveCurbLines: undefined,
  isFreightCorridor: undefined,
  isBusCorridor: undefined,
  existingLandUseContext: '',
  plannedLandUseContext: '',
  roadwayFunction: '',
  postedSpeedLimitMph: undefined,
  percentileSpeed85Mph: undefined,
  averageDailyTraffic: undefined,
  goals: {
    safety: false,
    economic: false,
    environmental: false,
    accessToDestinations: false,
    modeShift: false,
  },
};
