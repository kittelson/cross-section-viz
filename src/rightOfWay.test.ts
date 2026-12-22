import { createAlternativeCrossSection } from '@/alternativeCrossSection';
import { ALTERNATIVE_CROSS_SECTION_SCHEMA } from '@/alternativeCrossSection';
import { createDefaultStreet } from '@/defaultStreet';
import { EXISTING_CROSS_SECTION_SCHEMA } from '@/existingCrossSection';
import {
  MAX_RIGHT_OF_WAY_FT,
  MIN_RIGHT_OF_WAY_FT,
  normalizeRightOfWayFt,
} from '@/rightOfWay';

function getExisting(widthFt: number) {
  return {
    id: crypto.randomUUID(),
    location: { lat: 1, lng: 2 },
    street: { ...createDefaultStreet(), width: widthFt },
  };
}

function getAlternative(widthFt: number) {
  const alternative = createAlternativeCrossSection(
    'Alternative 1',
    createDefaultStreet(),
  );
  return {
    ...alternative,
    street: { ...alternative.street, width: widthFt },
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
});

describe('ALTERNATIVE_CROSS_SECTION_SCHEMA right-of-way', () => {
  it('accepts a width within the limits', () => {
    for (const width of [10, 80, 400]) {
      expect(
        ALTERNATIVE_CROSS_SECTION_SCHEMA.safeParse(getAlternative(width))
          .success,
      ).toBe(true);
    }
  });

  it('reports a width outside the limits', () => {
    for (const width of [9, 401]) {
      const result = ALTERNATIVE_CROSS_SECTION_SCHEMA.safeParse(
        getAlternative(width),
      );
      expect(result.success).toBe(false);
      expect(
        result.error?.issues.some(
          (issue) => issue.path[0] === 'street' && issue.path[1] === 'width',
        ),
      ).toBe(true);
    }
  });
});
