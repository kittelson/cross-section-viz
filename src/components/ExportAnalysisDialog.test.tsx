import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { PROJECT_DETAILS_ATOM } from '@/atoms';
import { ExportAnalysisDialog } from '@/components/ExportAnalysisDialog';

describe('ExportAnalysisDialog', () => {
  it('downloads the project named after the roadway', async () => {
    const store = createStore();
    store.set(PROJECT_DETAILS_ATOM, {
      ...store.get(PROJECT_DETAILS_ATOM),
      roadwayName: 'Main Street',
    });
    const createObjectURL = vi.fn(() => 'blob:project');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    let downloadName = '';
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        downloadName = this.download;
      });

    render(
      <Provider store={store}>
        <ExportAnalysisDialog />
      </Provider>,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Export Analysis/ }));
    await user.click(screen.getByRole('button', { name: /Download file/ }));

    expect(downloadName).toBe('main-street-cross-section.json');
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:project');
    click.mockRestore();
    vi.unstubAllGlobals();
  });
});
