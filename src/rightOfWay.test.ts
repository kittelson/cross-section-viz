import { createAlternativeCrossSection } from '@/alternativeCrossSection';
import { ALTERNATIVE_CROSS_SECTION_SCHEMA } from '@/alternativeCrossSection';
import { createDefaultStreet } from '@/defaultStreet';
import { EXISTING_CROSS_SECTION_SCHEMA } from '@/existingCrossSection';
import {
  getAlternativeWidthFt,
  MAX_RIGHT_OF_WAY_FT,
  MIN_RIGHT_OF_WAY_FT,
  normalizeRightOfWayFt,
  parseWidthFt,
} from '@/rightOfWay';

function getExisting(widthFt: number) {
  return {
    id: crypto.randomUUID(),
    location: { lat: 1, lng: 2 },
    street: { ...createDefaultStreet(), width: widthFt },
  };
}

function getAlternative(additionalRightOfWayFt: number) {
  const street = createDefaultStreet();
  const alternative = createAlternativeCrossSection('Alternative 1', street);
  return {
    ...alternative,
    additionalRightOfWayFt,
    street: {
      ...alternative.street,
      width: getAlternativeWidthFt(
        alternative.baseRightOfWayFt,
        additionalRightOfWayFt,
      ),
    },
  };
}

describe('right-of-way limits', () => {
  it('come from Streetmix as 10 to 400 ft', () => {
    expect(MIN_RIGHT_OF_WAY_FT).toBe(10);
    expect(MAX_RIGHT_OF_WAY_FT).toBe(400);
  });

  it('are enforced on the existing right-of-way', () => {
    const isValid = (width: number) =>
      EXISTING_CROSS_SECTION_SCHEMA.safeParse(getExisting(width)).success;
    expect(isValid(9)).toBe(false);
    expect(isValid(10)).toBe(true);
    expect(isValid(400)).toBe(true);
    expect(isValid(401)).toBe(false);
  });

  it('round a valid width to the nearest quarter foot', () => {
    expect(normalizeRightOfWayFt(66.1)).toBe(66);
    expect(normalizeRightOfWayFt(66.2)).toBe(66.25);
  });

  it('read feet and inches text', () => {
    expect(parseWidthFt('12.5')).toBe(12.5);
    expect(parseWidthFt('12\' 6"')).toBe(12.5);
  });
});

describe('ALTERNATIVE_CROSS_SECTION_SCHEMA right-of-way', () => {
  it('accepts a positive, negative or zero additional right-of-way', () => {
    for (const additional of [10, -10, 0]) {
      expect(
        ALTERNATIVE_CROSS_SECTION_SCHEMA.safeParse(getAlternative(additional))
          .success,
      ).toBe(true);
    }
  });

  it('rejects a width that is not base plus additional', () => {
    const alternative = getAlternative(4);
    const result = ALTERNATIVE_CROSS_SECTION_SCHEMA.safeParse({
      ...alternative,
      street: { ...alternative.street, width: alternative.street.width + 1 },
    });
    expect(result.success).toBe(false);
  });

  it('reports a total outside the limits on the additional field', () => {
    const result = ALTERNATIVE_CROSS_SECTION_SCHEMA.safeParse(
      getAlternative(1000),
    );
    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some(
        (issue) => issue.path[0] === 'additionalRightOfWayFt',
      ),
    ).toBe(true);
  });
});
