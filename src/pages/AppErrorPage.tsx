import { useEffect } from 'react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PATHS } from '@/paths';

function getRouteErrorMessage(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    if (typeof error.data === 'string' && error.data) {
      return error.data;
    }
    return error.statusText || `Request failed (${error.status})`;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Something went wrong.';
}

export function AppErrorPage() {
  const error = useRouteError();
  const message = getRouteErrorMessage(error);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-svh flex-col bg-muted/40">
      <header className="bg-primary text-primary-foreground shadow-sm">
        <div className="flex h-14 items-center px-6">
          <Link
            to={PATHS.home}
            className="text-lg font-semibold tracking-tight hover:underline"
          >
            MassDOT Cross-Section Reallocation Tool
          </Link>
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-2 max-w-lg text-center text-muted-foreground">
          {message}
        </p>
        <Button asChild className="mt-6">
          <Link to={PATHS.home}>Back to home</Link>
        </Button>
      </main>
    </div>
  );
}
