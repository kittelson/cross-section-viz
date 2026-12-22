import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { AppErrorPage } from '@/pages/AppErrorPage';

function ThrowError(): never {
  throw new Error('Test error');
}

describe('AppErrorPage', () => {
  it('shows the route error instead of the router default screen', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const router = createMemoryRouter(
      [
        {
          ErrorBoundary: AppErrorPage,
          children: [{ path: '/', Component: ThrowError }],
        },
      ],
      { initialEntries: ['/'] },
    );

    render(<RouterProvider router={router} />);

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeTruthy();
    expect(screen.getByText('Test error')).toBeTruthy();
    expect(screen.queryByText('Unexpected Application Error!')).toBeNull();

    consoleError.mockRestore();
  });
});
