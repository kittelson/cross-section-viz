import { createStore } from 'jotai';
import {
  ALTERNATIVES_ATOM,
  CAPACITY_SCENARIOS_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  MIN_SAFE_DIMENSION_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { createAlternativeCrossSection } from '@/alternativeCrossSection';
import {
  buildProject,
  createDefaultProject,
  hasActiveAnalysis,
  hasProjectData,
  PROJECT_SCHEMA,
  type Project,
} from '@/project';

function getProject(store: ReturnType<typeof createStore>): Project {
  return {
    projectDetails: store.get(PROJECT_DETAILS_ATOM),
    existing: store.get(EXISTING_CROSS_SECTION_ATOM),
    minSafeDimension: store.get(MIN_SAFE_DIMENSION_ATOM),
    alternatives: store.get(ALTERNATIVES_ATOM),
    capacityScenarios: store.get(CAPACITY_SCENARIOS_ATOM),
  };
}

describe('PROJECT_SCHEMA', () => {
  it('accepts the default, unfinished project', () => {
    expect(PROJECT_SCHEMA.safeParse(getProject(createStore())).success).toBe(
      true,
    );
  });

  it('accepts a project with an alternative', () => {
    const store = createStore();
    store.set(ALTERNATIVES_ATOM, [
      createAlternativeCrossSection(
        'Alternative 1',
        store.get(EXISTING_CROSS_SECTION_ATOM).street,
      ),
    ]);
    expect(PROJECT_SCHEMA.safeParse(getProject(store)).success).toBe(true);
  });

  it('rejects a project with an invalid field', () => {
    const project = getProject(createStore());
    project.projectDetails = {
      ...project.projectDetails,
      postedSpeedLimitMph: 1,
    };
    expect(PROJECT_SCHEMA.safeParse(project).success).toBe(false);
  });
});

describe('hasProjectData', () => {
  it('is false for the default project, whatever its ids', () => {
    expect(hasProjectData(createDefaultProject())).toBe(false);
  });

  it('is true once any value differs', () => {
    const project = createDefaultProject();
    expect(
      hasProjectData(
        buildProject({
          ...project,
          existing: {
            ...project.existing,
            street: { ...project.existing.street, width: 60 },
          },
        }),
      ),
    ).toBe(true);
  });

  it('is true once an alternative exists', () => {
    const project = createDefaultProject();
    const alternative = createAlternativeCrossSection(
      'Alternative 1',
      project.existing.street,
    );
    expect(hasProjectData({ ...project, alternatives: [alternative] })).toBe(
      true,
    );
  });
});

describe('hasActiveAnalysis', () => {
  it('is false for a default project that has not started a step', () => {
    expect(hasActiveAnalysis(createDefaultProject(), 0)).toBe(false);
  });

  it('is true once a step has been opened', () => {
    expect(hasActiveAnalysis(createDefaultProject(), 1)).toBe(true);
  });

  it('is true once the project has data', () => {
    const project = createDefaultProject();
    expect(
      hasActiveAnalysis(
        {
          ...project,
          projectDetails: { ...project.projectDetails, roadwayName: 'Main' },
        },
        0,
      ),
    ).toBe(true);
  });
});
