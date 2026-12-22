import { z } from 'zod';
import { copyStreet } from '@/defaultStreet';
import {
  DEFAULT_PROJECT_DETAILS,
  type ProjectDetailsFormValues,
} from '@/projectDetails';
import { RIGHT_OF_WAY_FT_SCHEMA } from '@/rightOfWay';
import { STREET_SCHEMA, type Street } from '@/schema/street';

export const ALTERNATIVE_CROSS_SECTION_SCHEMA = z.object({
  id: z.uuid(),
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
  // street.width is the alternative's right-of-way
  street: STREET_SCHEMA.extend({
    width: RIGHT_OF_WAY_FT_SCHEMA,
  }),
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
