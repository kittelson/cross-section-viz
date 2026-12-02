import { z } from 'zod';
import {
  defaultProjectDetails,
  type ProjectDetailsFormValues,
} from '@/projectDetails';

export const alternativeConfigSchema = z.object({
  id: z.string(),
  alternativeName: z.string().min(1, { error: 'Enter an alternative name.' }),
  targetSpeedMph: z
    .number({ error: 'Enter a valid target speed.' })
    .min(5, { error: 'Target speed must be at least 5 mph.' })
    .optional()
    .nullable(),
  hasParallelBikeFacility: z.boolean(),
  averageDailyTraffic: z
    .number({ error: 'Enter a valid average daily traffic.' })
    .int({ error: 'Average daily traffic must be a whole number.' })
    .min(0, { error: 'Average daily traffic must be at least 0.' })
    .max(1000000)
    .optional()
    .nullable(),
});

export type AlternativeConfigFormValues = z.infer<
  typeof alternativeConfigSchema
>;

export function nextAlternativeName(
  alternatives: AlternativeConfigFormValues[],
) {
  let nextNumber = alternatives.length + 1;
  const names = new Set(alternatives.map((alt) => alt.alternativeName));
  while (names.has(`Alternative ${nextNumber}`)) {
    nextNumber += 1;
  }
  return `Alternative ${nextNumber}`;
}

export function createAlternativeConfig(
  alternativeName: string,
  projectDetails: ProjectDetailsFormValues = defaultProjectDetails,
): AlternativeConfigFormValues {
  return {
    id: crypto.randomUUID(),
    alternativeName,
    hasParallelBikeFacility: false,
    averageDailyTraffic: projectDetails.averageDailyTraffic || 6000,
    targetSpeedMph: projectDetails.postedSpeedLimitMph,
  };
}

export const defaultAlternatives: AlternativeConfigFormValues[] = [
  createAlternativeConfig('Alternative 1'),
];
