import { z } from 'zod';
import { createDefaultStreet } from '@/defaultStreet';
import { streetSchema, type Street } from '@/schema/street';

export const existingCrossSectionSchema = z.object({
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
  street: streetSchema.extend({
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

export type ExistingCrossSection = z.infer<typeof existingCrossSectionSchema>;

export function createExistingCrossSection(
  street: Street = createDefaultStreet(),
): ExistingCrossSectionFormValues {
  return { id: crypto.randomUUID(), location: null, street };
}
