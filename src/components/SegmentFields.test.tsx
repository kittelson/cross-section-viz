import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import type { ReactNode } from 'react';
import store from '@/streetmix/client/src/store';
import { updateStreetData } from '@/streetmix/client/src/store/slices/street';
import { createDefaultStreet } from '@/defaultStreet';
import { convertToStreetmix } from '@/streetmixAdapter';
import { BoundaryFields } from '@/components/BoundaryFields';
import { SliceFields } from '@/components/SliceFields';

function renderWithStore(ui: ReactNode) {
  const { locale } = store.getState();
  render(
    <Provider store={store}>
      <IntlProvider locale={locale.locale} messages={locale.messages}>
        {ui}
      </IntlProvider>
    </Provider>,
  );
}

function getSegments() {
  return store.getState().street.segments;
}

beforeEach(() => {
  store.dispatch(updateStreetData(convertToStreetmix(createDefaultStreet())));
});

describe('SliceFields', () => {
  it('labels the width in the street’s units', () => {
    renderWithStore(<SliceFields index={1} onRemoved={vi.fn()} />);
    expect(screen.getByLabelText('Width (ft)')).toBeInTheDocument();
  });

  it('removes the slice and reports it', async () => {
    const user = userEvent.setup();
    const onRemoved = vi.fn();
    const removed = getSegments()[1].id;
    const count = getSegments().length;
    renderWithStore(<SliceFields index={1} onRemoved={onRemoved} />);

    await user.click(screen.getByRole('button', { name: 'Delete segment' }));

    expect(onRemoved).toHaveBeenCalled();
    expect(getSegments()).toHaveLength(count - 1);
    expect(getSegments().map(({ id }) => id)).not.toContain(removed);
  });
});

describe('BoundaryFields', () => {
  it('adds a floor with the + button', async () => {
    const user = userEvent.setup();
    const before = store.getState().street.boundary.left.floors;
    renderWithStore(<BoundaryFields position="left" />);

    await user.click(screen.getByRole('button', { name: 'Add a floor' }));

    expect(store.getState().street.boundary.left.floors).toBe(before + 1);
  });
});
