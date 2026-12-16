import { ALTERNATIVE_CROSS_SECTION_SCHEMA } from '@/alternativeCrossSection';
import { EXISTING_CROSS_SECTION_SCHEMA } from '@/existingCrossSection';
import { isRowSmallerThanMinSafeDimension } from '@/minSafeDimension';
import { PATHS } from '@/paths';
import type { Project } from '@/project';
import { PROJECT_DETAILS_SCHEMA } from '@/projectDetails';
import { getStepIndex } from '@/steps';

// The first page whose Continue would not succeed with this project, or
// Output when every page is complete.
export function getFirstIncompleteStepIndex(project: Project): number {
  const pageChecks = [
    {
      path: PATHS.existingCrossSection,
      isComplete: EXISTING_CROSS_SECTION_SCHEMA.safeParse(project.existing)
        .success,
    },
    {
      path: PATHS.projectDetails,
      isComplete: PROJECT_DETAILS_SCHEMA.safeParse(project.projectDetails)
        .success,
    },
    {
      path: PATHS.minSafeDimension,
      isComplete:
        !isRowSmallerThanMinSafeDimension(project.existing.street.width) ||
        project.minSafeDimension.selectedOption != null,
    },
    {
      path: PATHS.editCrossSection,
      isComplete:
        project.alternatives.length > 0 &&
        project.alternatives.every(
          (alternative) =>
            ALTERNATIVE_CROSS_SECTION_SCHEMA.safeParse(alternative).success,
        ),
    },
  ];
  const incomplete = pageChecks.find((check) => !check.isComplete);
  return getStepIndex(incomplete?.path ?? PATHS.output);
}
