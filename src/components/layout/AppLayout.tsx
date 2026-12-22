import { StepGuard } from '@/components/layout/StepGuard';
import { Stepper } from '@/components/layout/Stepper';
import { useLeavePrompt } from '@/useLeavePrompt';
import Navbar from './Navbar';

export function AppLayout() {
  useLeavePrompt();

  return (
    <div className="flex min-h-svh flex-col bg-muted/40">
      <Navbar />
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
