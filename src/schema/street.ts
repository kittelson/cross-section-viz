import { z } from 'zod';

// Lengths are in feet. Streetmix stores meters; src/streetConversion.ts
// converts at the editor boundary.

export const segmentSchema = z.object({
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

export const boundarySchema = z.object({
  id: z.string().min(1),
  variant: z.string().min(1),
  floors: z.number().int().min(0),
  elevation: z.number(),
});

export const streetSchema = z.object({
  schemaVersion: z.literal(35),
  width: z.number().positive(),
  segments: z.array(segmentSchema),
  boundary: z.object({ left: boundarySchema, right: boundarySchema }),
});

export type Segment = z.infer<typeof segmentSchema>;
export type Boundary = z.infer<typeof boundarySchema>;
export type Street = z.infer<typeof streetSchema>;
