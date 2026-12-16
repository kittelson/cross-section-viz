import { z } from 'zod';
import { ALTERNATIVE_CROSS_SECTION_SCHEMA } from '@/alternativeCrossSection';
import { CAPACITY_SCENARIO_SCHEMA } from '@/capacity';
import { UNFINISHED_EXISTING_CROSS_SECTION_SCHEMA } from '@/existingCrossSection';
import { MIN_SAFE_DIMENSION_OPTION_VALUES } from '@/minSafeDimension';
import {
  INTERSECTION_TYPE_VALUES,
  LAND_USE_CONTEXT_VALUES,
  PROJECT_DETAILS_SCHEMA,
  ROADWAY_FUNCTION_VALUES,
} from '@/projectDetails';

const EMPTY_SELECTION = z.literal('');

// Project details as saved: a select the user has not chosen yet is ''.
const UNFINISHED_PROJECT_DETAILS_SCHEMA = PROJECT_DETAILS_SCHEMA.extend({
  existingLandUseContext: z.enum(LAND_USE_CONTEXT_VALUES).or(EMPTY_SELECTION),
  plannedLandUseContext: z.enum(LAND_USE_CONTEXT_VALUES).or(EMPTY_SELECTION),
  roadwayFunction: z.enum(ROADWAY_FUNCTION_VALUES).or(EMPTY_SELECTION),
  downstreamIntersectionType: z
    .enum(INTERSECTION_TYPE_VALUES)
    .or(EMPTY_SELECTION),
});

// The saved project. It checks each field's own rules and allows an
// unfinished project. The active alternative, furthest step and undo history
// are not part of it.
export const PROJECT_SCHEMA = z.object({
  projectDetails: UNFINISHED_PROJECT_DETAILS_SCHEMA,
  existing: UNFINISHED_EXISTING_CROSS_SECTION_SCHEMA,
  minSafeDimension: z.object({
    selectedOption: z.enum(MIN_SAFE_DIMENSION_OPTION_VALUES).nullable(),
  }),
  alternatives: z.array(ALTERNATIVE_CROSS_SECTION_SCHEMA),
  capacityScenarios: z.array(CAPACITY_SCENARIO_SCHEMA),
});

export type Project = z.infer<typeof PROJECT_SCHEMA>;
