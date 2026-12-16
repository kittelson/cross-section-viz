import { useSetAtom } from 'jotai';
import { FURTHEST_STEP_INDEX_ATOM } from '@/atoms';
import { getStepIndex } from '@/steps';

// Returns a function that opens the step at `path`. Call it when Continue
// succeeds, before navigating, so the route guard lets the user through.
export function useRaiseFurthestStep() {
  const setFurthestStepIndex = useSetAtom(FURTHEST_STEP_INDEX_ATOM);

  return function raiseFurthestStep(path: string) {
    const index = getStepIndex(path);
    setFurthestStepIndex((current) => Math.max(current, index));
  };
}
