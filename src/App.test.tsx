import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { PATHS } from '@/paths';
import { FURTHEST_STEP_INDEX_ATOM, PROJECT_DETAILS_ATOM } from '@/atoms';
import { BASENAME, ROUTES } from '@/routes';

vi.mock('@/streetmix/StreetImage', () => ({
  StreetImage: ({ label }: { label: string }) => (
    <div role="img" aria-label={label} />
  ),
}));

function renderAt(path: string, store = createStore()) {
  const router = createMemoryRouter(ROUTES, {
    basename: BASENAME,
    initialEntries: [path],
  });
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return router;
}

describe('App', () => {
  it('shows the tool title on the home page', () => {
    renderAt(PATHS.home);
    expect(
      screen.getByRole('heading', {
        name: 'MassDOT Cross-Section Reallocation Tool',
      }),
    ).toBeTruthy();
  });

  it('keeps About in the header and future steps unlinked', () => {
    renderAt(PATHS.home);

    expect(screen.getByRole('link', { name: 'About' })).toBeTruthy();
    expect(
      screen.queryByRole('link', { name: 'Existing Cross-Section' }),
    ).toBeNull();
    expect(screen.queryByRole('link', { name: 'Project Details' })).toBeNull();
  });

  it('lets you return to completed steps but not skip ahead', async () => {
    const user = userEvent.setup();
    renderAt(PATHS.home);

    await user.click(screen.getByRole('button', { name: 'New Analysis' }));

    expect(await screen.findByRole('link', { name: 'Home' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Project Details' })).toBeNull();

    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(
      await screen.findByRole('link', { name: 'Existing Cross-Section' }),
    ).toBeTruthy();
  });

  it('raises the furthest step only when Continue succeeds', async () => {
    const user = userEvent.setup();
    const store = createStore();
    renderAt(PATHS.home, store);
    expect(store.get(FURTHEST_STEP_INDEX_ATOM)).toBe(0);

    await user.click(screen.getByRole('button', { name: 'New Analysis' }));
    expect(store.get(FURTHEST_STEP_INDEX_ATOM)).toBe(1);

    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(store.get(FURTHEST_STEP_INDEX_ATOM)).toBe(1);
  });

  it('redirects a URL past the furthest step to the furthest step', async () => {
    const store = createStore();
    store.set(FURTHEST_STEP_INDEX_ATOM, 1);
    const router = renderAt(PATHS.output, store);

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(PATHS.existingCrossSection),
    );
  });

  it('lets a URL at or before the furthest step open', () => {
    const store = createStore();
    store.set(FURTHEST_STEP_INDEX_ATOM, 4);
    const router = renderAt(PATHS.editCrossSection, store);

    expect(router.state.location.pathname).toBe(PATHS.editCrossSection);
  });

  it('does not guard About', () => {
    const router = renderAt(PATHS.about);
    expect(router.state.location.pathname).toBe(PATHS.about);
  });

  it('asks before leaving only when the project has data', () => {
    const store = createStore();
    renderAt(PATHS.home, store);

    const untouched = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(untouched);
    expect(untouched.defaultPrevented).toBe(false);

    store.set(PROJECT_DETAILS_ATOM, (current) => ({
      ...current,
      roadwayName: 'Main Street',
    }));
    const edited = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(edited);
    expect(edited.defaultPrevented).toBe(true);
  });
});
