import { z } from 'zod';
import { createDefaultStreet } from '@/defaultStreet';
import { STREET_SCHEMA, type Street } from '@/schema/street';

const LOCATION_SCHEMA = z.object({ lat: z.number(), lng: z.number() });

// The existing cross section as saved: the location may not be chosen yet.
export const UNFINISHED_EXISTING_CROSS_SECTION_SCHEMA = z.object({
  id: z.uuid(),
  location: LOCATION_SCHEMA.nullable(),
  street: STREET_SCHEMA,
});

export const EXISTING_CROSS_SECTION_SCHEMA = z.object({
  id: z.uuid(),
  location: LOCATION_SCHEMA.nullable().refine((value) => value != null, {
    error: 'Select a cross section location on the map or from search.',
  }),
  // street.width is the roadway right-of-way
  street: STREET_SCHEMA.extend({
    width: z
      .number({ error: 'Enter the right-of-way width.' })
      .min(1, { error: 'Right-of-way must be at least 1 ft.' }),
  }),
});

// The form may hold a cleared width; the atom never does.
export type ExistingCrossSectionFormValues = {
  id: string;
  location: { lat: number; lng: number } | null;
  street: Omit<Street, 'width'> & { width: number | null };
};

export type ExistingCrossSection = z.infer<
  typeof UNFINISHED_EXISTING_CROSS_SECTION_SCHEMA
>;

export function createExistingCrossSection(
  street: Street = createDefaultStreet(),
): ExistingCrossSection {
  return { id: crypto.randomUUID(), location: null, street };
}
