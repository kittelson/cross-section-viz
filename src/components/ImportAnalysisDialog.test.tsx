import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import {
  ACTIVE_ALTERNATIVE_ID_ATOM,
  ALTERNATIVES_ATOM,
  FURTHEST_STEP_INDEX_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { ImportAnalysisDialog } from '@/components/ImportAnalysisDialog';
import { PATHS } from '@/paths';
import { createDefaultProject } from '@/project';
import { buildProjectFileText } from '@/projectFile';
import { STEPS } from '@/steps';

function renderDialog(store: ReturnType<typeof createStore>) {
  const router = createMemoryRouter(
    [
      { path: PATHS.home, element: <ImportAnalysisDialog /> },
      ...STEPS.slice(1).map((step) => ({
        path: step.to,
        element: <p>{step.label} page</p>,
      })),
    ],
    { initialEntries: [PATHS.home] },
  );
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return router;
}

async function chooseFile(text: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Import analysis' }));
  const file = new File([text], 'project.json', { type: 'application/json' });
  await user.upload(screen.getByLabelText('Analysis file'), file);
  return user;
}

describe('ImportAnalysisDialog', () => {
  it('reports invalid JSON and changes nothing', async () => {
    const store = createStore();
    renderDialog(store);
    await chooseFile('{nope');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The file is not valid JSON.',
    );
    expect(store.get(FURTHEST_STEP_INDEX_ATOM)).toBe(0);
  });

  it('lists every invalid field', async () => {
    const store = createStore();
    renderDialog(store);
    const project = createDefaultProject();
    await chooseFile(
      JSON.stringify({
        ...project,
        projectDetails: { ...project.projectDetails, postedSpeedLimitMph: 1 },
        alternatives: 'none',
      }),
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('projectDetails.postedSpeedLimitMph');
    expect(alert).toHaveTextContent('alternatives');
    expect(store.get(ALTERNATIVES_ATOM)).toEqual([]);
  });

  it('replaces the project and opens the first incomplete page', async () => {
    const store = createStore();
    const router = renderDialog(store);
    const project = createDefaultProject();
    project.projectDetails = { ...project.projectDetails, roadwayName: 'Elm' };
    await chooseFile(buildProjectFileText(project));

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(PATHS.existingCrossSection),
    );
    expect(store.get(PROJECT_DETAILS_ATOM).roadwayName).toBe('Elm');
    expect(store.get(FURTHEST_STEP_INDEX_ATOM)).toBe(1);
    expect(store.get(ACTIVE_ALTERNATIVE_ID_ATOM)).toBeNull();
  });

  it('asks before replacing a project that has data', async () => {
    const store = createStore();
    store.set(PROJECT_DETAILS_ATOM, {
      ...store.get(PROJECT_DETAILS_ATOM),
      roadwayName: 'Open project',
    });
    const router = renderDialog(store);
    const project = createDefaultProject();
    project.projectDetails = { ...project.projectDetails, roadwayName: 'Elm' };
    const user = await chooseFile(buildProjectFileText(project));

    expect(await screen.findByText('Replace the open project?')).toBeVisible();
    expect(store.get(PROJECT_DETAILS_ATOM).roadwayName).toBe('Open project');

    await user.click(screen.getByRole('button', { name: 'Replace project' }));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(PATHS.existingCrossSection),
    );
    expect(store.get(PROJECT_DETAILS_ATOM).roadwayName).toBe('Elm');
  });
});
