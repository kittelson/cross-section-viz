import type { Boundary, Segment, Street } from '@/schema/street';

// Streetmix's default street (src/streetmix/client/src/streets/
// default_template.yaml) as Streetmix lays it out in US customary units.
const defaultSegments: Omit<Segment, 'id'>[] = [
  segment('sidewalk', 'dense', 6, 0.5),
  segment('sidewalk-tree', 'big', 2, 0.5),
  segment('transit-shelter', 'left|street-level', 9, 0.5),
  segment('sidewalk-lamp', 'right|modern', 2, 0.5),
  segment('bus-lane', 'inbound|shared|typical', 12, 0),
  segment('drive-lane', 'inbound|car', 9, 0),
  segment('divider', 'bush', 3, 0.5),
  segment('turn-lane', 'outbound|left-straight', 10, 0),
  segment('parking-lane', 'outbound|right', 7, 0),
  segment('divider', 'planter-box', 4, 0),
  segment('bike-lane', 'outbound|green|road', 6, 0),
  segment('sidewalk-lamp', 'left|modern', 2, 0.5),
  segment('sidewalk-tree', 'big', 2, 0.5),
  segment('sidewalk', 'normal', 6, 0.5),
];

function segment(
  type: string,
  variantString: string,
  width: number,
  elevation: number,
): Omit<Segment, 'id'> {
  return {
    type,
    variantString,
    width,
    elevation,
    slope: { on: false, values: [] },
  };
}

function boundary(variant: string, floors: number): Boundary {
  return { id: crypto.randomUUID(), variant, floors, elevation: 0.5 };
}

export function createDefaultStreet(): Street {
  return {
    schemaVersion: 35,
    width: 80,
    segments: defaultSegments.map((s) => ({ ...s, id: crypto.randomUUID() })),
    boundary: { left: boundary('narrow', 4), right: boundary('wide', 3) },
  };
}

// A copy with fresh segment and boundary ids, for starting a new cross
// section from an existing one.
export function copyStreet(street: Street): Street {
  return {
    ...street,
    segments: street.segments.map((s) => ({
      ...structuredClone(s),
      id: crypto.randomUUID(),
    })),
    boundary: {
      left: { ...street.boundary.left, id: crypto.randomUUID() },
      right: { ...street.boundary.right, id: crypto.randomUUID() },
    },
  };
}
