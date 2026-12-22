import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import {
  ALTERNATIVES_ATOM,
  CREATED_AT_ATOM,
  FURTHEST_STEP_INDEX_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { createAlternativeCrossSection } from '@/alternativeCrossSection';
import { PATHS } from '@/paths';
import { createDefaultProject } from '@/project';
import { BASENAME, ROUTES } from '@/routes';
import { STEPS } from '@/steps';

vi.mock('@/streetmix/StreetImage', () => ({
  StreetImage: ({ label }: { label: string }) => (
    <div role="img" aria-label={label} />
  ),
}));

function renderHome(store = createStore()) {
  const router = createMemoryRouter(ROUTES, {
    basename: BASENAME,
    initialEntries: [PATHS.home],
  });
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return { router, store };
}

describe('HomePage', () => {
  it('starts a new analysis without asking when none is active', async () => {
    const user = userEvent.setup();
    const { router, store } = renderHome();

    expect(
      screen.queryByRole('button', { name: 'Continue analysis' }),
    ).toBeNull();

    await user.click(screen.getByRole('button', { name: 'New Analysis' }));

    expect(
      screen.queryByText(
        'Are you sure? starting a new project will clear the existing analysis.',
      ),
    ).toBeNull();
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(PATHS.existingCrossSection),
    );
    expect(store.get(FURTHEST_STEP_INDEX_ATOM)).toBe(1);
    expect(store.get(CREATED_AT_ATOM)).toEqual(expect.any(String));
  });

  it('shows the active analysis and continues to the active step', async () => {
    const user = userEvent.setup();
    const store = createStore();
    const street = createDefaultProject().existing.street;
    store.set(PROJECT_DETAILS_ATOM, {
      ...store.get(PROJECT_DETAILS_ATOM),
      community: 'Boston',
      roadwayName: 'Main Street',
    });
    store.set(FURTHEST_STEP_INDEX_ATOM, 4);
    store.set(CREATED_AT_ATOM, '2026-12-20T15:00:00.000Z');
    store.set(ALTERNATIVES_ATOM, [
      createAlternativeCrossSection('Alternative 1', street),
      createAlternativeCrossSection('Alternative 2', street),
    ]);
    const { router } = renderHome(store);

    expect(screen.getByText('Main Street')).toBeTruthy();
    expect(screen.getByText('Boston')).toBeTruthy();
    expect(
      await screen.findByRole('img', { name: 'Existing cross-section' }),
    ).toBeTruthy();
    expect(screen.getByText('2 alternatives')).toBeTruthy();
    expect(
      screen.getByText('2 alternatives').parentElement?.textContent,
    ).toContain(STEPS[4].label);
    expect(
      screen.getByText(
        `Created ${new Date('2026-12-20T15:00:00.000Z').toLocaleDateString(
          undefined,
          {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          },
        )}`,
      ),
    ).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Continue analysis' }));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(PATHS.editCrossSection),
    );
  });

  it('asks before starting a new analysis when one is active', async () => {
    const user = userEvent.setup();
    const store = createStore();
    store.set(PROJECT_DETAILS_ATOM, {
      ...store.get(PROJECT_DETAILS_ATOM),
      roadwayName: 'Main Street',
    });
    store.set(FURTHEST_STEP_INDEX_ATOM, 2);
    const { router } = renderHome(store);

    await user.click(screen.getByRole('button', { name: 'New Analysis' }));

    expect(
      await screen.findByText(
        'Are you sure? starting a new project will clear the existing analysis.',
      ),
    ).toBeTruthy();
    expect(store.get(PROJECT_DETAILS_ATOM).roadwayName).toBe('Main Street');
    expect(router.state.location.pathname).toBe(PATHS.home);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(store.get(PROJECT_DETAILS_ATOM).roadwayName).toBe('Main Street');
    expect(router.state.location.pathname).toBe(PATHS.home);
  });

  it('clears the existing analysis after confirming a new one', async () => {
    const user = userEvent.setup();
    const store = createStore();
    store.set(PROJECT_DETAILS_ATOM, {
      ...store.get(PROJECT_DETAILS_ATOM),
      community: 'Boston',
      roadwayName: 'Main Street',
    });
    store.set(FURTHEST_STEP_INDEX_ATOM, 3);
    store.set(CREATED_AT_ATOM, '2026-12-20T15:00:00.000Z');
    store.set(ALTERNATIVES_ATOM, [
      createAlternativeCrossSection(
        'Alternative 1',
        createDefaultProject().existing.street,
      ),
    ]);
    const { router } = renderHome(store);

    await user.click(screen.getByRole('button', { name: 'New Analysis' }));
    await user.click(
      await screen.findByRole('button', { name: 'Start new analysis' }),
    );

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(PATHS.existingCrossSection),
    );
    expect(store.get(PROJECT_DETAILS_ATOM).roadwayName).toBe('');
    expect(store.get(PROJECT_DETAILS_ATOM).community).toBe('');
    expect(store.get(ALTERNATIVES_ATOM)).toEqual([]);
    expect(store.get(FURTHEST_STEP_INDEX_ATOM)).toBe(1);
    expect(store.get(CREATED_AT_ATOM)).not.toBe('2026-12-20T15:00:00.000Z');
  });
});
