import type { AlternativeCrossSectionFormValues } from '@/alternativeCrossSection';
import type { ProjectDetailsFormValues } from '@/projectDetails';
import { z } from 'zod';

export const INTERSECTION_TYPE_VALUES = [
  'signalTwoLane',
  'signalFourLane',
  'signalSixLane',
  'signalEightLane',
] as const;

export const INTERSECTION_TYPE_OPTIONS = [
  { value: 'signalTwoLane', label: 'Signal - Two Lane' },
  { value: 'signalFourLane', label: 'Signal - Four Lane' },
  { value: 'signalSixLane', label: 'Signal - Six Lane' },
  { value: 'signalEightLane', label: 'Signal - Eight Lane' },
] as const;

export const CAPACITY_SCENARIO_SCHEMA = z.object({
  id: z.string(),
  label: z.string(),
  averageDailyTraffic: z
    .number({ error: 'Enter an average daily traffic.' })
    .int({ error: 'Average daily traffic must be a whole number.' })
    .min(0)
    .max(1000000),
  downstreamIntersectionType: z.enum(INTERSECTION_TYPE_VALUES, {
    error: 'Select the controlling downstream intersection type.',
  }),
  dFactor: z.number({ error: 'Enter a D factor.' }).min(0).max(1),
  gcRatio: z.number({ error: 'Enter a g/C ratio.' }).min(0).max(1),
});

export const CAPACITY_FORM_SCHEMA = z.object({
  scenarios: z.array(CAPACITY_SCENARIO_SCHEMA),
});

export type CapacityScenario = z.infer<typeof CAPACITY_SCENARIO_SCHEMA>;
export type CapacityFormValues = z.infer<typeof CAPACITY_FORM_SCHEMA>;

export type CapacityResults = {
  peakHourDcRatio: number;
  sixteenHourEfficiency: number;
  sixteenHourExcessCapacity: number;
  hoursBelowCapacity: number;
};

const defaultIntersectionType =
  INTERSECTION_TYPE_VALUES[1] satisfies CapacityScenario['downstreamIntersectionType'];

export const DEFAULT_CAPACITY_SCENARIOS: CapacityScenario[] = [
  {
    id: 'existing',
    label: 'Existing Cross-Section',
    averageDailyTraffic: 6000,
    downstreamIntersectionType: 'signalFourLane',
    dFactor: 0.5,
    gcRatio: 0.1,
  },
];

export const CAPACITY_RESULTS_BY_ID: Record<string, CapacityResults> = {
  existing: {
    peakHourDcRatio: 0.16,
    sixteenHourEfficiency: 0,
    sixteenHourExcessCapacity: 28.3,
    hoursBelowCapacity: 24,
  },
};

const placeholderAlternativeResults: CapacityResults = {
  peakHourDcRatio: 0.31,
  sixteenHourEfficiency: 0,
  sixteenHourExcessCapacity: 12.3,
  hoursBelowCapacity: 24,
};

export function getCapacityResults(id: string): CapacityResults {
  return CAPACITY_RESULTS_BY_ID[id] ?? placeholderAlternativeResults;
}

export function buildCapacityScenarios(
  alternatives: AlternativeCrossSectionFormValues[],
  projectDetails: ProjectDetailsFormValues,
  previous: CapacityScenario[] = [],
): CapacityScenario[] {
  const previousById = new Map(
    previous.map((scenario) => [scenario.id, scenario]),
  );
  const existingPrevious = previousById.get('existing');

  return [
    {
      id: 'existing',
      label: 'Existing Cross-Section',
      averageDailyTraffic:
        existingPrevious?.averageDailyTraffic ??
        projectDetails.averageDailyTraffic ??
        0,
      downstreamIntersectionType:
        existingPrevious?.downstreamIntersectionType ?? defaultIntersectionType,
      dFactor: existingPrevious?.dFactor ?? 0.5,
      gcRatio: existingPrevious?.gcRatio ?? 0.1,
    },
    ...alternatives.map((alternative) => {
      const previousScenario = previousById.get(alternative.id);
      return {
        id: alternative.id,
        label: alternative.alternativeName,
        averageDailyTraffic:
          previousScenario?.averageDailyTraffic ??
          alternative.averageDailyTraffic ??
          0,
        downstreamIntersectionType:
          previousScenario?.downstreamIntersectionType ??
          defaultIntersectionType,
        dFactor: previousScenario?.dFactor ?? 0.5,
        gcRatio: previousScenario?.gcRatio ?? 0.1,
      };
    }),
  ];
}
