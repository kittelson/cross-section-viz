import type { RouteObject } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { PATHS } from '@/paths';
import { AboutPage } from '@/pages/AboutPage';
import { AppErrorPage } from '@/pages/AppErrorPage';
import { CapacityDemoPage } from '@/pages/CapacityDemoPage';
import { EditCrossSectionPage } from '@/pages/EditCrossSectionPage';
import { ExistingCrossSectionPage } from '@/pages/ExistingCrossSectionPage';
import { HomePage } from '@/pages/HomePage';
import { MinSafeDimensionPage } from '@/pages/MinSafeDimensionPage';
import { OutputPage } from '@/pages/OutputPage';
import { ProjectDetailsPage } from '@/pages/ProjectDetailsPage';

export { PATHS as paths };

export const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export const ROUTES: RouteObject[] = [
  {
    Component: AppLayout,
    ErrorBoundary: AppErrorPage,
    children: [
      { path: PATHS.home, Component: HomePage },
      { path: PATHS.about, Component: AboutPage },
      {
        path: PATHS.existingCrossSection,
        Component: ExistingCrossSectionPage,
      },
      { path: PATHS.projectDetails, Component: ProjectDetailsPage },
      { path: PATHS.minSafeDimension, Component: MinSafeDimensionPage },
      { path: PATHS.editCrossSection, Component: EditCrossSectionPage },
      { path: PATHS.output, Component: OutputPage },
      { path: PATHS.capacityDemo, Component: CapacityDemoPage },
    ],
  },
];
