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

describe('Alternative right-of-way', () => {
  async function commitRightOfWay(
    store: ReturnType<typeof createStore>,
    text: string,
  ) {
    renderPage(PATHS.editCrossSection, store);
    const user = userEvent.setup();
    const field = (await screen.findByLabelText(
      'Right-of-way',
    )) as HTMLInputElement;
    expect(field.type).toBe('number');
    await user.clear(field);
    if (text) {
      await user.type(field, text);
    }
    await user.tab();
    return { user, field };
  }

  it('commits the entered feet as the alternative width', async () => {
    const store = getStoreWithAlternative();
    await commitRightOfWay(store, '84');

    await waitFor(() => {
      expect(store.get(ALTERNATIVES_ATOM)[0].street.width).toBe(84);
    });
  });

  it('shows the existing right-of-way under the input', async () => {
    const store = getStoreWithAlternative();
    renderPage(PATHS.editCrossSection, store);

    await screen.findByText('Existing: 80ft');
  });

  it('shows an error and saves nothing when the width is out of range', async () => {
    const store = getStoreWithAlternative();
    const before = store.get(ALTERNATIVES_ATOM)[0].street.width;
    await commitRightOfWay(store, '401');

    await screen.findByText(/at most 400 ft/);
    expect(store.get(ALTERNATIVES_ATOM)[0].street.width).toBe(before);
  });

  it('reverts to the committed value on Escape', async () => {
    const store = getStoreWithAlternative();
    renderPage(PATHS.editCrossSection, store);
    const user = userEvent.setup();
    const field = (await screen.findByLabelText(
      'Right-of-way',
    )) as HTMLInputElement;

    await user.clear(field);
    await user.type(field, '12{Escape}');

    expect(field.value).toBe('80');
    expect(store.get(ALTERNATIVES_ATOM)[0].street.width).toBe(80);
  });
});

describe('Existing right-of-way commit', () => {
  it('leaves every alternative width unchanged', async () => {
    const store = getStoreWithAlternative();
    store.set(ALTERNATIVES_ATOM, (current) => [
      {
        ...current[0],
        street: { ...current[0].street, width: 84 },
      },
    ]);
    renderPage(PATHS.existingCrossSection, store);
    const user = userEvent.setup();
    const field = (await screen.findByLabelText(
      'Right-of-way',
    )) as HTMLInputElement;
    expect(field.type).toBe('number');

    await user.clear(field);
    await user.type(field, '100');
    await user.tab();

    await waitFor(() => {
      expect(store.get(EXISTING_CROSS_SECTION_ATOM).street.width).toBe(100);
      expect(store.get(ALTERNATIVES_ATOM)[0].street.width).toBe(84);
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

    await screen.findByText(/at most 400 ft/);
    expect(store.get(EXISTING_CROSS_SECTION_ATOM).street.width).toBe(before);
  });
});
