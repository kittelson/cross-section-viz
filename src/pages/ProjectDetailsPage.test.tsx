import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createAlternativeCrossSection } from '@/alternativeCrossSection';
import {
  ACTIVE_ALTERNATIVE_ID_ATOM,
  ALTERNATIVES_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DEV_PREFILL } from '@/devPrefill';
import { PATHS } from '@/paths';
import { BASENAME, ROUTES } from '@/routes';

function createFilledStore() {
  const store = createStore();
  store.set(PROJECT_DETAILS_ATOM, (current) => ({
    ...current,
    ...DEV_PREFILL.projectDetails,
    averageDailyTraffic: 12000,
    postedSpeedLimitMph: 35,
  }));
  store.set(EXISTING_CROSS_SECTION_ATOM, (current) => ({
    ...current,
    street: { ...current.street, width: 66 },
  }));
  return store;
}

async function submitProjectDetails(store: ReturnType<typeof createStore>) {
  const router = createMemoryRouter(ROUTES, {
    basename: BASENAME,
    initialEntries: [PATHS.projectDetails],
  });
  render(
    <Provider store={store}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </Provider>,
  );
  await userEvent
    .setup()
    .click(screen.getByRole('button', { name: 'Continue' }));
}

describe('ProjectDetailsPage', () => {
  it('adds Alternative 1 from the existing street and project details', async () => {
    const store = createFilledStore();

    await submitProjectDetails(store);

    const existingStreet = store.get(EXISTING_CROSS_SECTION_ATOM).street;
    const alternatives = store.get(ALTERNATIVES_ATOM);
    expect(alternatives).toHaveLength(1);
    const [first] = alternatives;
    expect(first.alternativeName).toBe('Alternative 1');
    expect(first.street.width).toBe(66);
    expect(first.street.segments.map((segment) => segment.type)).toEqual(
      existingStreet.segments.map((segment) => segment.type),
    );
    expect(first.averageDailyTraffic).toBe(12000);
    expect(first.targetSpeedMph).toBe(35);
    expect(store.get(ACTIVE_ALTERNATIVE_ID_ATOM)).toBe(first.id);
  });

  it('leaves alternatives that already exist untouched', async () => {
    const store = createFilledStore();
    const existing = [
      createAlternativeCrossSection('Alternative 1', {
        ...store.get(EXISTING_CROSS_SECTION_ATOM).street,
        width: 66,
      }),
    ];
    store.set(ALTERNATIVES_ATOM, existing);

    await submitProjectDetails(store);

    expect(store.get(ALTERNATIVES_ATOM)).toBe(existing);
  });
});
