import { DEV_PREFILL, isDevPrefillEnabled } from '@/devPrefill';
import {
  createExistingCrossSection,
  EXISTING_CROSS_SECTION_SCHEMA,
} from '@/existingCrossSection';
import { MIN_SAFE_DIMENSION_OPTION_VALUES } from '@/minSafeDimension';
import {
  DEFAULT_PROJECT_DETAILS,
  PROJECT_DETAILS_SCHEMA,
} from '@/projectDetails';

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
describe('DEV_PREFILL values', () => {
  it('complete a valid project details form', () => {
    const values = {
      ...DEFAULT_PROJECT_DETAILS,
      ...DEV_PREFILL.projectDetails,
    };
    expect(PROJECT_DETAILS_SCHEMA.safeParse(values).success).toBe(true);
  });

  it('keeps required project details empty without prefill', () => {
    expect(DEFAULT_PROJECT_DETAILS.postedSpeedLimitMph).toBeUndefined();
    expect(DEFAULT_PROJECT_DETAILS.averageDailyTraffic).toBeUndefined();
    expect(DEFAULT_PROJECT_DETAILS.canMoveCurbLines).toBeUndefined();
    expect(DEFAULT_PROJECT_DETAILS.isFreightCorridor).toBeUndefined();
    expect(DEFAULT_PROJECT_DETAILS.isBusCorridor).toBeUndefined();
    expect(DEFAULT_PROJECT_DETAILS.goals).toEqual({
      safety: false,
      economic: false,
      environmental: false,
      accessToDestinations: false,
      modeShift: false,
    });
    expect(
      PROJECT_DETAILS_SCHEMA.safeParse(DEFAULT_PROJECT_DETAILS).success,
    ).toBe(false);
  });

  it('complete a valid existing cross-section form', () => {
    const values = {
      ...createExistingCrossSection(),
      location: DEV_PREFILL.crossSectionLocation,
    };
    expect(EXISTING_CROSS_SECTION_SCHEMA.safeParse(values).success).toBe(true);
  });

  it('select a known minimum safe dimension idea', () => {
    expect(MIN_SAFE_DIMENSION_OPTION_VALUES).toContain(
      DEV_PREFILL.minSafeDimension.selectedOption,
    );
  });
});
