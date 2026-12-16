import { Link, NavLink } from 'react-router-dom';
import { ExportAnalysisDialog } from '@/components/ExportAnalysisDialog';
import { StepGuard } from '@/components/layout/StepGuard';
import { Stepper } from '@/components/layout/Stepper';
import { cn } from '@/lib/utils';
import { PATHS } from '@/paths';
import { useLeavePrompt } from '@/useLeavePrompt';

export function AppLayout() {
  useLeavePrompt();

  return (
    <div className="flex min-h-svh flex-col bg-muted/40">
      <header className="bg-primary text-primary-foreground shadow-sm">
        <div className="flex h-14 items-center justify-between px-6">
          <Link to={PATHS.home} className="flex items-center gap-2">
            <span className="text-lg font-semibold tracking-tight hover:underline">
              MassDOT Cross Section Reallocation Tool
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <ExportAnalysisDialog />
            <NavLink
              to={PATHS.about}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-white/15',
                  isActive && 'bg-white/20',
                )
              }
            >
              About
            </NavLink>
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="w-64 shrink-0 border-r bg-card px-5 py-8">
          <Stepper />
        </aside>
        <main className="flex-1 px-6 py-6">
          <StepGuard />
        </main>
      </div>
    </div>
  );
}
