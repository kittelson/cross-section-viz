import { z } from 'zod';
import { copyStreet } from '@/defaultStreet';
import {
  DEFAULT_PROJECT_DETAILS,
  type ProjectDetailsFormValues,
} from '@/projectDetails';
import { STREET_SCHEMA, type Street } from '@/schema/street';

export const ALTERNATIVE_CROSS_SECTION_SCHEMA = z.object({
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
  street: STREET_SCHEMA,
});

export type AlternativeCrossSectionFormValues = z.infer<
  typeof ALTERNATIVE_CROSS_SECTION_SCHEMA
>;

export function getNextAlternativeName(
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
  projectDetails: ProjectDetailsFormValues = DEFAULT_PROJECT_DETAILS,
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
