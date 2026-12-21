import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createAlternativeCrossSection } from '@/alternativeCrossSection';
import {
  ACTIVE_ALTERNATIVE_ID_ATOM,
  ALTERNATIVES_ATOM,
  EXISTING_CROSS_SECTION_ATOM,
  FURTHEST_STEP_INDEX_ATOM,
  PROJECT_DETAILS_ATOM,
} from '@/atoms';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DEV_PREFILL } from '@/devPrefill';
import { PATHS } from '@/paths';
import { BASENAME, ROUTES } from '@/routes';
import { STEPS } from '@/steps';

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

function renderProjectDetails(store: ReturnType<typeof createStore>) {
  store.set(FURTHEST_STEP_INDEX_ATOM, STEPS.length - 1);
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
  return router;
}

async function submitProjectDetails(store: ReturnType<typeof createStore>) {
  renderProjectDetails(store);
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

    expect(store.get(ALTERNATIVES_ATOM)).toEqual(existing);
  });

  it('commits a valid field to the atom on blur', async () => {
    const store = createStore();
    renderProjectDetails(store);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Community'), 'Springfield');
    expect(store.get(PROJECT_DETAILS_ATOM).community).toBe('');
    await user.tab();

    await waitFor(() =>
      expect(store.get(PROJECT_DETAILS_ATOM).community).toBe('Springfield'),
    );
  });

  it('commits posted speed to the atom on blur', async () => {
    const store = createStore();
    renderProjectDetails(store);
    const user = userEvent.setup();

    await user.type(
      screen.getByLabelText('What is the posted speed limit?'),
      '40',
    );
    expect(store.get(PROJECT_DETAILS_ATOM).postedSpeedLimitMph).toBeUndefined();
    await user.tab();

    await waitFor(() =>
      expect(store.get(PROJECT_DETAILS_ATOM).postedSpeedLimitMph).toBe(40),
    );
  });

  it('starts posted speed and average daily traffic blank', () => {
    const store = createStore();
    renderProjectDetails(store);

    expect(
      (
        screen.getByLabelText(
          'What is the posted speed limit?',
        ) as HTMLInputElement
      ).value,
    ).toBe('');
    expect(
      (
        screen.getByLabelText(
          'What is the average daily traffic?',
        ) as HTMLInputElement
      ).value,
    ).toBe('');
    expect(store.get(PROJECT_DETAILS_ATOM).postedSpeedLimitMph).toBeUndefined();
    expect(store.get(PROJECT_DETAILS_ATOM).averageDailyTraffic).toBeUndefined();
  });

  it('starts yes/no questions and project goals unselected', () => {
    const store = createStore();
    renderProjectDetails(store);

    for (const name of [
      'Can you move curb lines?',
      'Is this a freight corridor?',
      'Is there frequent bus activity on this corridor?',
    ]) {
      const group = screen.getByRole('radiogroup', { name });
      expect(
        [...group.querySelectorAll('input[type="radio"]')].some(
          (input) => (input as HTMLInputElement).checked,
        ),
      ).toBe(false);
    }

    for (const goal of [
      'Safety',
      'Economic',
      'Environmental',
      'Access to destinations',
      'Mode Shift',
    ]) {
      expect(
        screen
          .getByRole('checkbox', { name: goal })
          .getAttribute('aria-checked'),
      ).toBe('false');
    }

    expect(store.get(PROJECT_DETAILS_ATOM).canMoveCurbLines).toBeUndefined();
    expect(store.get(PROJECT_DETAILS_ATOM).isFreightCorridor).toBeUndefined();
    expect(store.get(PROJECT_DETAILS_ATOM).isBusCorridor).toBeUndefined();
    expect(store.get(PROJECT_DETAILS_ATOM).goals).toEqual({
      safety: false,
      economic: false,
      environmental: false,
      accessToDestinations: false,
      modeShift: false,
    });
  });

  it('keeps an invalid value out of the atom and shows the error', async () => {
    const store = createStore();
    renderProjectDetails(store);
    const user = userEvent.setup();
    const speed = screen.getByLabelText('What is the posted speed limit?');

    await user.clear(speed);
    await user.type(speed, '1');
    await user.tab();

    expect(await screen.findByText(/at least 5 mph/)).toBeInTheDocument();
    expect(store.get(PROJECT_DETAILS_ATOM).postedSpeedLimitMph).toBeUndefined();
  });

  it('does not continue while the page is incomplete', async () => {
    const store = createStore();
    const router = renderProjectDetails(store);

    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Continue' }));

    expect(
      await screen.findByText('Select the existing land use context.'),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toContain(PATHS.projectDetails);
    expect(store.get(ALTERNATIVES_ATOM)).toHaveLength(0);
  });
});
