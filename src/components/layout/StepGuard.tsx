import { useAtomValue } from 'jotai';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FURTHEST_STEP_INDEX_ATOM } from '@/atoms';
import { getStepIndex, STEPS } from '@/steps';

// Keeps a typed URL or bookmark from skipping ahead: a step past the furthest
// one reached redirects there. Pages that aren't steps (About, capacity demo)
// have index -1 and always show.
export function StepGuard() {
  const { pathname } = useLocation();
  const furthestStepIndex = useAtomValue(FURTHEST_STEP_INDEX_ATOM);

  if (getStepIndex(pathname) > furthestStepIndex) {
    // replace, so Back doesn't return to the blocked URL.
    return <Navigate to={STEPS[furthestStepIndex].to} replace />;
  }
  return <Outlet />;
}
