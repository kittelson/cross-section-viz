import { z } from 'zod';
import { copyStreet } from '@/defaultStreet';
import {
  DEFAULT_PROJECT_DETAILS,
  type ProjectDetailsFormValues,
} from '@/projectDetails';
import {
  getAlternativeWidthFt,
  isRightOfWayInRange,
  MAX_RIGHT_OF_WAY_FT,
  MIN_RIGHT_OF_WAY_FT,
  RIGHT_OF_WAY_FT_SCHEMA,
} from '@/rightOfWay';
import { STREET_SCHEMA, type Street } from '@/schema/street';

export const ALTERNATIVE_CROSS_SECTION_SCHEMA = z
  .object({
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
    baseRightOfWayFt: RIGHT_OF_WAY_FT_SCHEMA,
    additionalRightOfWayFt: z.number({
      error: 'Enter a valid number of feet.',
    }),
    street: STREET_SCHEMA,
  })
  .check((context) => {
    const { baseRightOfWayFt, additionalRightOfWayFt, street } = context.value;
    const widthFt = getAlternativeWidthFt(
      baseRightOfWayFt,
      additionalRightOfWayFt,
    );
    if (!isRightOfWayInRange(widthFt)) {
      context.issues.push({
        code: 'custom',
        input: additionalRightOfWayFt,
        path: ['additionalRightOfWayFt'],
        message: `Existing plus additional right-of-way must be ${MIN_RIGHT_OF_WAY_FT}-${MAX_RIGHT_OF_WAY_FT} ft.`,
      });
    }
    if (street.width !== widthFt) {
      context.issues.push({
        code: 'custom',
        input: street.width,
        path: ['street', 'width'],
        message:
          'Street width must equal existing plus additional right-of-way.',
      });
    }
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
    baseRightOfWayFt: existingStreet.width,
    additionalRightOfWayFt: 0,
    street: copyStreet(existingStreet),
  };
}
