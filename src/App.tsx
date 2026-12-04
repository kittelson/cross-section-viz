import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { TooltipProvider } from '@/components/ui/tooltip';
import { BASENAME, ROUTES } from '@/routes';

const router = createBrowserRouter(ROUTES, { basename: BASENAME });

export default function App() {
  return (
    <TooltipProvider>
      <RouterProvider router={router} />
    </TooltipProvider>
  );
}
