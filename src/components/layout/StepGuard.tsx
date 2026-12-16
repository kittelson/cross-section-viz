import { useAtomValue } from 'jotai';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FURTHEST_STEP_INDEX_ATOM } from '@/atoms';
import { getStepIndex, STEPS } from '@/steps';

export function StepGuard() {
  const { pathname } = useLocation();
  const furthestStepIndex = useAtomValue(FURTHEST_STEP_INDEX_ATOM);

  if (getStepIndex(pathname) > furthestStepIndex) {
    return <Navigate to={STEPS[furthestStepIndex].to} replace />;
  }
  return <Outlet />;
}
