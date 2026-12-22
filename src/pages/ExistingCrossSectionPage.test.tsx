import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { EXISTING_CROSS_SECTION_ATOM, FURTHEST_STEP_INDEX_ATOM } from '@/atoms';
import { TooltipProvider } from '@/components/ui/tooltip';
import { PATHS } from '@/paths';
import { BASENAME, ROUTES } from '@/routes';
import { STEPS } from '@/steps';

function renderExistingCrossSection(store: ReturnType<typeof createStore>) {
  store.set(FURTHEST_STEP_INDEX_ATOM, STEPS.length - 1);
  const router = createMemoryRouter(ROUTES, {
    basename: BASENAME,
    initialEntries: [PATHS.existingCrossSection],
  });
  render(
    <Provider store={store}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </Provider>,
  );
  return router;
}

describe('ExistingCrossSectionPage', () => {
  it('commits a valid right-of-way on blur', async () => {
    const store = createStore();
    renderExistingCrossSection(store);
    const user = userEvent.setup();
    const rightOfWay = (await screen.findByLabelText(
      'Right-of-way',
    )) as HTMLInputElement;
    expect(rightOfWay.type).toBe('number');

    await user.clear(rightOfWay);
    await user.type(rightOfWay, '72');
    await user.tab();

    await waitFor(() =>
      expect(store.get(EXISTING_CROSS_SECTION_ATOM).street.width).toBe(72),
    );
  });

  it('keeps an empty right-of-way out of the atom', async () => {
    const store = createStore();
    const before = store.get(EXISTING_CROSS_SECTION_ATOM).street.width;
    renderExistingCrossSection(store);
    const user = userEvent.setup();
    const rightOfWay = await screen.findByLabelText('Right-of-way');

    await user.clear(rightOfWay);
    await user.tab();

    expect(
      await screen.findByText('Enter the right-of-way width.'),
    ).toBeInTheDocument();
    expect(store.get(EXISTING_CROSS_SECTION_ATOM).street.width).toBe(before);
  });

  it('does not continue without a location', async () => {
    const store = createStore();
    const router = renderExistingCrossSection(store);

    await userEvent
      .setup()
      .click(await screen.findByRole('button', { name: 'Continue' }));

    expect(
      await screen.findByText(/Select a cross-section location/),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toContain(
      PATHS.existingCrossSection,
    );
  });
});
