import { z } from 'zod';
import { copyStreet } from '@/defaultStreet';
import {
  defaultProjectDetails,
  type ProjectDetailsFormValues,
} from '@/projectDetails';
import { streetSchema, type Street } from '@/schema/street';

export const alternativeCrossSectionSchema = z.object({
  id: z.uuid(),
  alternativeName: z.string().min(1, { error: 'Enter an alternative name.' }),
  targetSpeedMph: z
    .number({ error: 'Enter the target speed.' })
    .min(0)
    .optional()
    .nullable(),
  hasParallelBikeFacility: z.boolean(),
  averageDailyTraffic: z
    .number({ error: 'Enter an average daily traffic.' })
    .int({ error: 'Average daily traffic must be a whole number.' })
    .min(0)
    .max(1000000),
  street: streetSchema,
});

export type AlternativeCrossSectionFormValues = z.infer<
  typeof alternativeCrossSectionSchema
>;

export function nextAlternativeName(
  alternatives: AlternativeCrossSectionFormValues[],
) {
  let nextNumber = alternatives.length + 1;
  const names = new Set(alternatives.map((alt) => alt.alternativeName));
  while (names.has(`Alternative ${nextNumber}`)) {
    nextNumber += 1;
  }
  return `Alternative ${nextNumber}`;
}

// A new alternative starts from a copy of the existing street.
export function createAlternativeCrossSection(
  alternativeName: string,
  existingStreet: Street,
  projectDetails: ProjectDetailsFormValues = defaultProjectDetails,
): AlternativeCrossSectionFormValues {
  return {
    id: crypto.randomUUID(),
    alternativeName,
    hasParallelBikeFacility: false,
    averageDailyTraffic: projectDetails.averageDailyTraffic || 6000,
    targetSpeedMph: projectDetails.postedSpeedLimitMph,
    street: copyStreet(existingStreet),
  };
}
