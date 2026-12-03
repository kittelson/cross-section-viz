import { devPrefill, isDevPrefillEnabled } from '@/devPrefill';
import {
  createExistingCrossSection,
  existingCrossSectionSchema,
} from '@/existingCrossSection';
import { minSafeDimensionOptionValues } from '@/minSafeDimension';
import { defaultProjectDetails, projectDetailsSchema } from '@/projectDetails';

describe('isDevPrefillEnabled', () => {
  it.each([
    ['development', undefined, false],
    ['development', 'true', true],
    ['development', 'false', false],
    ['test', undefined, false],
    ['production', undefined, false],
  ])('MODE=%s VITE_PREFILL_FORMS=%s → %s', (MODE, VITE_PREFILL_FORMS, on) => {
    expect(isDevPrefillEnabled({ MODE, VITE_PREFILL_FORMS })).toBe(on);
  });

  it('is off under the test runner', () => {
    expect(isDevPrefillEnabled()).toBe(false);
  });
});

// Prefilled forms must pass the real validation, or prefill stops helping.
describe('devPrefill values', () => {
  it('complete a valid project details form', () => {
    const values = { ...defaultProjectDetails, ...devPrefill.projectDetails };
    expect(projectDetailsSchema.safeParse(values).success).toBe(true);
  });

  it('complete a valid existing cross-section form', () => {
    const values = {
      ...createExistingCrossSection(),
      location: devPrefill.crossSectionLocation,
    };
    expect(existingCrossSectionSchema.safeParse(values).success).toBe(true);
  });

  it('select a known minimum safe dimension idea', () => {
    expect(minSafeDimensionOptionValues).toContain(
      devPrefill.minSafeDimension.selectedOption,
    );
  });
});
