import { z } from 'zod';

// Lengths are in feet. Streetmix's editor holds meters; src/streetmixAdapter.ts
// converts when a street is loaded into or saved from the editor.

export const SEGMENT_SCHEMA = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  // Variant values joined by '|' in the type's variant order, e.g. 'inbound|car'
  variantString: z.string(),
  width: z.number().positive(),
  elevation: z.number(),
  elevationChanged: z.boolean().optional(),
  slope: z.object({ on: z.boolean(), values: z.array(z.number()) }),
  label: z.string().optional(),
});

export const BOUNDARY_SCHEMA = z.object({
  id: z.string().min(1),
  variant: z.string().min(1),
  floors: z.number().int().min(0),
  elevation: z.number(),
});

export const STREET_SCHEMA = z.object({
  schemaVersion: z.literal(35),
  width: z.number().positive(),
  segments: z.array(SEGMENT_SCHEMA),
  boundary: z.object({ left: BOUNDARY_SCHEMA, right: BOUNDARY_SCHEMA }),
});

export type Segment = z.infer<typeof SEGMENT_SCHEMA>;
export type Boundary = z.infer<typeof BOUNDARY_SCHEMA>;
export type Street = z.infer<typeof STREET_SCHEMA>;
