import { z } from 'zod';

// ---- Overview (high → low) ----
// Types are listed here as an outline; the schemas they come from are
// defined below, bottom-up, since a schema must exist before it is used.

export type Analysis = z.infer<typeof ANALYSIS_SCHEMA>;

// Project outputs are a view of the analysis, not a separate copy.
export type ProjectOutputs = Pick<
  Analysis,
  'existing' | 'alternatives' | 'measureGoalMatrix' | 'capacityAnalysis'
>;

export type ProjectInputs = z.infer<typeof PROJECT_INPUTS_SCHEMA>;
export type LandUseContext = z.infer<typeof LAND_USE_CONTEXT_SCHEMA>;
export type RoadFunction = z.infer<typeof ROAD_FUNCTION_SCHEMA>;
export type CrossSection = z.infer<typeof CROSS_SECTION_SCHEMA>;
export type MeasureGoalMatrix = z.infer<typeof MEASURE_GOAL_MATRIX_SCHEMA>;
export type MeasureGoalCell = z.infer<typeof MEASURE_GOAL_CELL_SCHEMA>;
export type MeasureValue = z.infer<typeof MEASURE_VALUE_SCHEMA>;
export type MeasureEffect = z.infer<typeof MEASURE_EFFECT_SCHEMA>;
export type Measure = z.infer<typeof MEASURE_SCHEMA>;
export type CapacityAnalysis = z.infer<typeof CAPACITY_ANALYSIS_SCHEMA>;

// ---- Project inputs ----

export const PROJECT_GOAL_SCHEMA = z.enum([
  'safety',
  'economic',
  'environmental',
  'accessToDestinations',
  'modeShift',
]);

export const BASIC_PROJECT_INFO_SCHEMA = z.object({
  community: z.string().trim().min(1).max(100),
  roadwayName: z.string().trim().min(1).max(100),
  projectExtents: z.string().trim().min(1).max(100),
  projectCorridorLengthMiles: z.number().int().min(0),
});

export const LAND_USE_CONTEXT_SCHEMA = z.enum([
  'rural',
  'ruralTown',
  'suburban',
  'urban',
  'urbanCore',
]);

export const ROAD_FUNCTION_SCHEMA = z.enum(['access', 'distributor']);

export const PROJECT_DETAILS_SCHEMA = z.object({
  canMoveCurbLine: z.boolean(),
  existingLandUseContext: LAND_USE_CONTEXT_SCHEMA,
  plannedLandUseContext: LAND_USE_CONTEXT_SCHEMA,
  desiredFunctionOfRoad: ROAD_FUNCTION_SCHEMA,
  isFreightCorridor: z.boolean(),
  hasFrequentBusActivity: z.boolean(),
});

export const EXISTING_CONDITIONS_SCHEMA = z.object({
  postedSpeedMph: z.number().int().min(5).max(85).multipleOf(5),
  eightyFifthPercentileSpeedMph: z
    .number()
    .int()
    .min(5)
    .max(85)
    .multipleOf(5)
    .nullable(),
  aadt: z.number().int().min(0),
});

export const PROJECT_GOALS_SCHEMA = z.record(PROJECT_GOAL_SCHEMA, z.boolean());

export const BACKGROUND_PLANNING_SCHEMA = z.object({
  climateActionPlan: z.boolean(),
  activeTransportationPlan: z.boolean(),
  longTermTransitServicePlan: z.boolean(),
  safetyActionPlan: z.boolean(),
  completeStreetsPolicy: z.boolean(),
  visionZeroPolicy: z.boolean(),
  freightCorridorPlan: z.boolean(),
});

export const PROJECT_INPUTS_SCHEMA = z.object({
  basicProjectInfo: BASIC_PROJECT_INFO_SCHEMA,
  projectDetails: PROJECT_DETAILS_SCHEMA,
  existingConditions: EXISTING_CONDITIONS_SCHEMA,
  projectGoals: PROJECT_GOALS_SCHEMA,
  backgroundPlanning: BACKGROUND_PLANNING_SCHEMA,
});

// ---- Cross section ----

// Minimal slice of Streetmix's StreetJson (packages/types in streetmix/streetmix).
// Loose objects keep fields we don't model, so a street round-trips intact.
export const STREETMIX_SEGMENT_SCHEMA = z.looseObject({
  type: z.string(),
  variantString: z.string(),
  width: z.number(),
});

export const STREETMIX_STREET_SCHEMA = z.looseObject({
  schemaVersion: z.number().int(),
  width: z.number(),
  segments: z.array(STREETMIX_SEGMENT_SCHEMA),
});

export const CROSS_SECTION_SCHEMA = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(100),
  street: STREETMIX_STREET_SCHEMA,
});

// ---- Measure × goal matrix ----

// Rows of the measure × goal matrix
export const MEASURE_SCHEMA = z.enum([
  'addBusLanes',
  'removeBikeLanes',
  'widenBikeLanes',
  'removePedestrianInfrastructure',
  'addPedestrianInfrastructure',
  'removeTravelLanes',
  'narrowTravelLanes',
  'addParking',
]);

// TODO: replace with an enum of glyph meanings; the UI maps each to an icon
export const GLYPH_SCHEMA = z.string();

export const MEASURE_EFFECT_SCHEMA = z.enum([
  'lowAdverseEffect',
  'mediumAdverseEffect',
  'highAdverseEffect',
  'lowPositiveEffect',
  'mediumPositiveEffect',
  'highPositiveEffect',
  'noSignificantEffect',
]);

export const MEASURE_VALUE_SCHEMA = z.object({
  effect: MEASURE_EFFECT_SCHEMA,
  value: z.string(),
});

// One cell: the glyphs shown in suggested edits, and the values shown
// in the impact summary.
export const MEASURE_GOAL_CELL_SCHEMA = z.object({
  values: z.array(MEASURE_VALUE_SCHEMA).min(1).max(2),
  valueGlyphs: z.array(GLYPH_SCHEMA).min(1).max(2),
});

// Measure × goal matrix for one cross-section, read as matrix[measure]?.[goal]
export const MEASURE_GOAL_MATRIX_SCHEMA = z.partialRecord(
  MEASURE_SCHEMA,
  z.partialRecord(PROJECT_GOAL_SCHEMA, MEASURE_GOAL_CELL_SCHEMA),
);

// ---- Capacity analysis ----

export const DOWNSTREAM_INTERSECTION_SCHEMA = z.enum([
  'signalTwoLane',
  'signalFourLane',
  'signalSixLane',
  'signalEightLane',
]);

// Capacity results for one cross-section. Percents are stored as fractions
// (0.25 = 25%), as in Excel.
export const CAPACITY_ANALYSIS_SCHEMA = z.object({
  aadt: z.number().int().min(0),
  controllingDownstreamIntersection: DOWNSTREAM_INTERSECTION_SCHEMA,
  dFactor: z.number().nonnegative(),
  gcRatio: z.number().nonnegative().min(0).max(1),
  maxDCRatio: z.number().nonnegative().min(0).max(1),
  efficiency16hr: z.number().min(0).max(1), // percent
  excessCapacity16hr: z.number(),
  ttlHoursBelowCapacity: z.number().min(0).max(24),
});

// ---- Analysis ----

// Units: lengths in feet, speeds in mph. Convert only at the Streetmix boundary.
// A step is null until the user completes it.
export const ANALYSIS_SCHEMA = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  projectInputs: PROJECT_INPUTS_SCHEMA.nullable(),
  existing: CROSS_SECTION_SCHEMA.nullable(),
  // Existing right of way minus a value TBD
  minimumSafeDimensionFt: z.number().nonnegative().nullable(),
  alternatives: z.array(CROSS_SECTION_SCHEMA),
  // Suggested edits (glyphs) and impact summary (values).
  // Keyed by cross-section id (existing or an alternative)
  measureGoalMatrix: z.record(z.uuid(), MEASURE_GOAL_MATRIX_SCHEMA),
  // Keyed by cross-section id (existing or an alternative)
  capacityAnalysis: z.record(z.uuid(), CAPACITY_ANALYSIS_SCHEMA),
});
