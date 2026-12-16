import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createAlternativeCrossSection } from '@/alternativeCrossSection';
import {
  ALTERNATIVES_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  FURTHEST_STEP_INDEX_ATOM,
} from '@/atoms';
import { TooltipProvider } from '@/components/ui/tooltip';
import { PATHS } from '@/paths';
import { BASENAME, ROUTES } from '@/routes';
import { STEPS } from '@/steps';

function renderPage(path: string, store: ReturnType<typeof createStore>) {
  store.set(FURTHEST_STEP_INDEX_ATOM, STEPS.length - 1);
  const router = createMemoryRouter(ROUTES, {
    basename: BASENAME,
    initialEntries: [path],
  });
  render(
    <Provider store={store}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </Provider>,
  );
}

function getStoreWithAlternative() {
  const store = createStore();
  store.set(ALTERNATIVES_ATOM, [
    createAlternativeCrossSection(
      'Alternative 1',
      store.get(EXISTING_CROSS_SECTION_ATOM).street,
    ),
  ]);
  return store;
}

describe('Additional right-of-way', () => {
  async function commitAdditional(
    store: ReturnType<typeof createStore>,
    text: string,
  ) {
    renderPage(PATHS.editCrossSection, store);
    const user = userEvent.setup();
    const field = await screen.findByLabelText('Additional right-of-way');
    await user.clear(field);
    if (text) {
      await user.type(field, text);
    }
    await user.tab();
    return { user, field };
  }

  it.each([
    ['4', 4],
    ['-4', -4],
    ['', 0],
  ])('commits %j as %d and sets the width', async (text, additional) => {
    const store = getStoreWithAlternative();
    const base = store.get(ALTERNATIVES_ATOM)[0].baseRightOfWayFt;
    await commitAdditional(store, text);

    await waitFor(() => {
      const [alternative] = store.get(ALTERNATIVES_ATOM);
      expect(alternative.additionalRightOfWayFt).toBe(additional);
      expect(alternative.street.width).toBe(base + additional);
    });
  });

  it('shows an error and saves nothing when the total is out of range', async () => {
    const store = getStoreWithAlternative();
    await commitAdditional(store, '1000');

    expect(await screen.findByText(/must be 10-400 ft/)).toBeInTheDocument();
    expect(store.get(ALTERNATIVES_ATOM)[0].additionalRightOfWayFt).toBe(0);
  });

  it('reverts to the committed value on Escape', async () => {
    const store = getStoreWithAlternative();
    renderPage(PATHS.editCrossSection, store);
    const user = userEvent.setup();
    const field = await screen.findByLabelText('Additional right-of-way');

    await user.type(field, '12{Escape}');

    expect(field).toHaveValue('0');
    expect(store.get(ALTERNATIVES_ATOM)[0].additionalRightOfWayFt).toBe(0);
  });
});

describe('Existing right-of-way commit', () => {
  it('updates every alternative base and width, keeping its additional', async () => {
    const store = getStoreWithAlternative();
    store.set(ALTERNATIVES_ATOM, (current) => [
      {
        ...current[0],
        additionalRightOfWayFt: 4,
        street: { ...current[0].street, width: current[0].street.width + 4 },
      },
    ]);
    renderPage(PATHS.existingCrossSection, store);
    const user = userEvent.setup();
    const field = await screen.findByLabelText('Right-of-way');

    await user.clear(field);
    await user.type(field, '100');
    await user.tab();

    await waitFor(() => {
      const [alternative] = store.get(ALTERNATIVES_ATOM);
      expect(alternative.baseRightOfWayFt).toBe(100);
      expect(alternative.additionalRightOfWayFt).toBe(4);
      expect(alternative.street.width).toBe(104);
    });
  });

  it('rejects a right-of-way above 400 ft', async () => {
    const store = createStore();
    const before = store.get(EXISTING_CROSS_SECTION_ATOM).street.width;
    renderPage(PATHS.existingCrossSection, store);
    const user = userEvent.setup();
    const field = await screen.findByLabelText('Right-of-way');

    await user.clear(field);
    await user.type(field, '401');
    await user.tab();

    expect(await screen.findByText(/at most 400 ft/)).toBeInTheDocument();
    expect(store.get(EXISTING_CROSS_SECTION_ATOM).street.width).toBe(before);
  });
});
