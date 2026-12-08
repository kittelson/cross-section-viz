import { z } from 'zod';
import { createDefaultStreet } from '@/defaultStreet';
import { STREET_SCHEMA, type Street } from '@/schema/street';

export const EXISTING_CROSS_SECTION_SCHEMA = z.object({
  id: z.uuid(),
  location: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .nullable()
    .refine((value) => value != null, {
      error: 'Select a cross section location on the map or from search.',
    }),
  // street.width is the roadway right-of-way
  street: STREET_SCHEMA.extend({
    width: z
      .number({ error: 'Enter the right-of-way width.' })
      .min(1, { error: 'Right-of-way must be at least 1 ft.' }),
  }),
});

export type ExistingCrossSectionFormValues = {
  id: string;
  location: { lat: number; lng: number } | null;
  street: Omit<Street, 'width'> & { width: number | null };
};

export type ExistingCrossSection = z.infer<
  typeof EXISTING_CROSS_SECTION_SCHEMA
>;

export function createExistingCrossSection(
  street: Street = createDefaultStreet(),
): ExistingCrossSectionFormValues {
  return { id: crypto.randomUUID(), location: null, street };
}
