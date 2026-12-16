import { createStore } from 'jotai';
import {
  ALTERNATIVES_ATOM,
  CAPACITY_SCENARIOS_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  MIN_SAFE_DIMENSION_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { createAlternativeCrossSection } from '@/alternativeCrossSection';
import { PROJECT_SCHEMA, type Project } from '@/project';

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
