import { createDefaultStreet } from '@/defaultStreet';
import { STREET_SCHEMA, type Street } from '@/schema/street';
import { convertFromStreetmix, convertToStreetmix } from '@/streetmixAdapter';
import type { StreetState } from '@/streetmix/packages/types/src';

function loadIntoStreetmix(street: Street): StreetState {
  return convertToStreetmix(street) as StreetState;
}

describe('createDefaultStreet', () => {
  it('is a valid street whose segments fill its width', () => {
    const street = createDefaultStreet();
    expect(STREET_SCHEMA.safeParse(street).success).toBe(true);
    const occupied = street.segments.reduce((sum, s) => sum + s.width, 0);
    expect(occupied).toBe(street.width);
  });

  it('gives each call fresh ids', () => {
    const a = createDefaultStreet();
    const b = createDefaultStreet();
    expect(a.segments[0].id).not.toBe(b.segments[0].id);
  });
});

describe('convertToStreetmix', () => {
  it('converts feet to meters', () => {
    const street = createDefaultStreet();
    const streetmix = loadIntoStreetmix(street);
    expect(streetmix.width).toBe(24.384);
    expect(streetmix.segments[5]).toMatchObject({
      type: 'drive-lane',
      width: 2.743,
      elevation: 0,
      variant: { direction: 'inbound', 'car-type': 'car' },
    });
    expect(streetmix.segments[0].elevation).toBe(0.152);
    expect(streetmix.boundary.left.elevation).toBe(0.152);
  });

  it('sets imperial units and nothing else outside the street', () => {
    const streetmix = loadIntoStreetmix(createDefaultStreet());
    expect(streetmix.units).toBe(1);
    expect(Object.keys(streetmix).sort()).toEqual(
      ['boundary', 'schemaVersion', 'segments', 'units', 'width'].sort(),
    );
  });
});

describe('convertFromStreetmix', () => {
  it('round-trips a street in eighths of a foot', () => {
    const street = createDefaultStreet();
    street.segments[0].slope = { on: true, values: [0.5, 0.625] };
    street.segments[1].label = 'Trees';
    expect(convertFromStreetmix(loadIntoStreetmix(street))).toEqual(street);
  });

  it('drops Streetmix-only fields and clears slope values when off', () => {
    const streetmix = {
      ...loadIntoStreetmix(createDefaultStreet()),
      id: 'abc',
      editCount: 3,
      remainingWidth: 0,
    };
    streetmix.segments[0].slope = { on: false, values: [0.1, 0.2] };
    const street = convertFromStreetmix(streetmix);
    expect(Object.keys(street).sort()).toEqual(
      ['boundary', 'schemaVersion', 'segments', 'width'].sort(),
    );
    expect(street.segments[0]).not.toHaveProperty('variant');
    expect(street.segments[0].slope).toEqual({ on: false, values: [] });
  });
});
