import { createAlternativeCrossSection } from '@/alternativeCrossSection';
import { getFirstIncompleteStepIndex } from '@/getFirstIncompleteStepIndex';
import { PATHS } from '@/paths';
import { createDefaultProject, type Project } from '@/project';
import { DEFAULT_PROJECT_DETAILS } from '@/projectDetails';
import { getStepIndex } from '@/steps';

const COMPLETE_PROJECT_DETAILS = {
  ...DEFAULT_PROJECT_DETAILS,
  roadwayFunction: 'access',
  existingLandUseContext: 'urban',
  plannedLandUseContext: 'urban',
  roadwayName: 'Main Street',
  postedSpeedLimitMph: 25,
  averageDailyTraffic: 6000,
  canMoveCurbLines: false,
  isFreightCorridor: false,
  isBusCorridor: false,
} as const;

function createCompleteProject(): Project {
  const base = createDefaultProject();
  const existing = {
    ...base.existing,
    location: { lat: 42.3, lng: -71.1 },
    street: { ...base.existing.street, width: 80 },
  };
  return {
    ...base,
    projectDetails: {
      ...base.projectDetails,
      ...COMPLETE_PROJECT_DETAILS,
    },
    existing,
    minSafeDimension: { selectedOption: null },
    alternatives: [
      createAlternativeCrossSection(
        'Alternative 1',
        existing.street,
        base.projectDetails,
      ),
    ],
  };
}

describe('getFirstIncompleteStepIndex', () => {
  it('is Output for a complete project', () => {
    expect(getFirstIncompleteStepIndex(createCompleteProject())).toBe(
      getStepIndex(PATHS.output),
    );
  });

  it('is Existing Cross-Section without a location', () => {
    const project = createCompleteProject();
    project.existing = { ...project.existing, location: null };
    expect(getFirstIncompleteStepIndex(project)).toBe(
      getStepIndex(PATHS.existingCrossSection),
    );
  });

  it('is Project Details when a required select is empty', () => {
    const project = createCompleteProject();
    project.projectDetails = { ...project.projectDetails, roadwayFunction: '' };
    expect(getFirstIncompleteStepIndex(project)).toBe(
      getStepIndex(PATHS.projectDetails),
    );
  });

  it('is Min Safe Dimension when the right-of-way is too small and no option is chosen', () => {
    const project = createCompleteProject();
    project.existing = {
      ...project.existing,
      street: { ...project.existing.street, width: 20 },
    };
    expect(getFirstIncompleteStepIndex(project)).toBe(
      getStepIndex(PATHS.minSafeDimension),
    );
    project.minSafeDimension = { selectedOption: 'custom' };
    expect(getFirstIncompleteStepIndex(project)).not.toBe(
      getStepIndex(PATHS.minSafeDimension),
    );
  });

  it('is Edit Cross-Section without alternatives', () => {
    const project = createCompleteProject();
    project.alternatives = [];
    expect(getFirstIncompleteStepIndex(project)).toBe(
      getStepIndex(PATHS.editCrossSection),
    );
  });
});
