import { useStore } from 'jotai';
import { useEffect } from 'react';
import {
  ALTERNATIVES_ATOM,
  CAPACITY_SCENARIOS_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  MIN_SAFE_DIMENSION_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { buildProject, hasProjectData } from '@/project';

// Shows the browser's leave prompt when the tab closes or refreshes with
// project data in it.
export function useLeavePrompt() {
  const store = useStore();

  useEffect(() => {
    function promptBeforeLeaving(event: BeforeUnloadEvent) {
      const project = buildProject({
        projectDetails: store.get(PROJECT_DETAILS_ATOM),
        existing: store.get(EXISTING_CROSS_SECTION_ATOM),
        minSafeDimension: store.get(MIN_SAFE_DIMENSION_ATOM),
        alternatives: store.get(ALTERNATIVES_ATOM),
        capacityScenarios: store.get(CAPACITY_SCENARIOS_ATOM),
      });
      if (hasProjectData(project)) {
        event.preventDefault();
      }
    }

    window.addEventListener('beforeunload', promptBeforeLeaving);
    return () =>
      window.removeEventListener('beforeunload', promptBeforeLeaving);
  }, [store]);
}
