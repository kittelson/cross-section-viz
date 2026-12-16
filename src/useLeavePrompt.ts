import { useStore } from 'jotai';
import { useEffect } from 'react';
import { hasProjectData } from '@/project';
import { getStoredProject } from '@/projectStore';

// Shows the browser's leave prompt when the tab closes or refreshes with
// project data in it.
export function useLeavePrompt() {
  const store = useStore();

  useEffect(() => {
    function promptBeforeLeaving(event: BeforeUnloadEvent) {
      const project = getStoredProject(store);
      if (hasProjectData(project)) {
        event.preventDefault();
      }
    }

    window.addEventListener('beforeunload', promptBeforeLeaving);
    return () =>
      window.removeEventListener('beforeunload', promptBeforeLeaving);
  }, [store]);
}
