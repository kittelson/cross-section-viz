import { z } from 'zod';
import { ALTERNATIVE_CROSS_SECTION_SCHEMA } from '@/alternativeCrossSection';
import {
  CAPACITY_SCENARIO_SCHEMA,
  DEFAULT_CAPACITY_SCENARIOS,
} from '@/capacity';
import { createDefaultStreet } from '@/defaultStreet';
import { DEV_PREFILL, isDevPrefillEnabled } from '@/devPrefill';
import {
  createExistingCrossSection,
  UNFINISHED_EXISTING_CROSS_SECTION_SCHEMA,
} from '@/existingCrossSection';
import {
  DEFAULT_MIN_SAFE_DIMENSION,
  MIN_SAFE_DIMENSION_OPTION_VALUES,
} from '@/minSafeDimension';
import {
  DEFAULT_PROJECT_DETAILS,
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
  postedSpeedLimitMph:
    PROJECT_DETAILS_SCHEMA.shape.postedSpeedLimitMph.nullish(),
  averageDailyTraffic:
    PROJECT_DETAILS_SCHEMA.shape.averageDailyTraffic.nullish(),
  canMoveCurbLines: PROJECT_DETAILS_SCHEMA.shape.canMoveCurbLines.nullish(),
  isFreightCorridor: PROJECT_DETAILS_SCHEMA.shape.isFreightCorridor.nullish(),
  isBusCorridor: PROJECT_DETAILS_SCHEMA.shape.isBusCorridor.nullish(),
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

export function buildProject(parts: Project): Project {
  return {
    projectDetails: parts.projectDetails,
    existing: parts.existing,
    minSafeDimension: parts.minSafeDimension,
    alternatives: parts.alternatives,
    capacityScenarios: parts.capacityScenarios,
  };
}

// The project a new tab starts with. Dev prefill counts as default.
export function createDefaultProject(): Project {
  const prefill = isDevPrefillEnabled();
  return buildProject({
    projectDetails: {
      ...DEFAULT_PROJECT_DETAILS,
      ...(prefill && DEV_PREFILL.projectDetails),
      goals: {
        ...DEFAULT_PROJECT_DETAILS.goals,
        ...(prefill && DEV_PREFILL.projectDetails.goals),
      },
    },
    existing: {
      ...createExistingCrossSection(createDefaultStreet()),
      location: prefill ? { ...DEV_PREFILL.crossSectionLocation } : null,
    },
    minSafeDimension: {
      ...DEFAULT_MIN_SAFE_DIMENSION,
      ...(prefill && DEV_PREFILL.minSafeDimension),
    },
    alternatives: [],
    capacityScenarios: DEFAULT_CAPACITY_SCENARIOS.map((scenario) => ({
      ...scenario,
    })),
  });
}

// Ids are random and key order may change, so compare content only.
function getComparableContent(project: Project): string {
  return JSON.stringify(project, (key, value: unknown) => {
    if (key === 'id') {
      return undefined;
    }
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return Object.fromEntries(
        Object.entries(value).sort(([a], [b]) => a.localeCompare(b)),
      );
    }
    return value;
  });
}

export function hasProjectData(project: Project): boolean {
  return (
    getComparableContent(project) !==
    getComparableContent(createDefaultProject())
  );
}

// Started once the user has opened a step, imported, or entered data.
export function hasActiveAnalysis(
  project: Project,
  furthestStepIndex: number,
): boolean {
  return furthestStepIndex > 0 || hasProjectData(project);
}
