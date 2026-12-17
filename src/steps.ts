import { PATHS } from '@/paths';

export const STEPS = [
  { to: PATHS.home, label: 'Home' },
  { to: PATHS.existingCrossSection, label: 'Existing Cross-Section' },
  { to: PATHS.projectDetails, label: 'Project Details' },
  { to: PATHS.minSafeDimension, label: 'Min Safe Dimension' },
  { to: PATHS.editCrossSection, label: 'Edit Cross-Section' },
  { to: PATHS.output, label: 'Output' },
] as const;

// -1 for a page that is not a step (About, capacity demo).
export function getStepIndex(pathname: string): number {
  return STEPS.findIndex((step) => step.to === pathname);
}
