import { createStore } from 'jotai';
import { FURTHEST_STEP_INDEX_ATOM, PROJECT_DETAILS_ATOM } from '@/atoms';

describe('session storage', () => {
  it('writes an atom to sessionStorage under the app prefix', () => {
    const store = createStore();
    store.set(FURTHEST_STEP_INDEX_ATOM, 3);

    expect(sessionStorage.getItem('crossSectionViz.furthestStepIndex')).toBe(
      '3',
    );
  });

  it('reads stored values on init, before any component mounts', async () => {
    sessionStorage.setItem('crossSectionViz.furthestStepIndex', '4');
    sessionStorage.setItem(
      'crossSectionViz.projectDetails',
      JSON.stringify({ roadwayName: 'Main Street' }),
    );
    vi.resetModules();

    const atoms = await import('@/atoms');
    const store = createStore();

    expect(store.get(atoms.FURTHEST_STEP_INDEX_ATOM)).toBe(4);
    expect(store.get(atoms.PROJECT_DETAILS_ATOM)).toEqual({
      roadwayName: 'Main Street',
    });
  });

  it('starts from defaults when nothing is stored', () => {
    const store = createStore();
    expect(store.get(FURTHEST_STEP_INDEX_ATOM)).toBe(0);
    expect(store.get(PROJECT_DETAILS_ATOM).roadwayName).toBe('');
  });
});
