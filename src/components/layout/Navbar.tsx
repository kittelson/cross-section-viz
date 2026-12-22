import { Link } from 'react-router-dom';
import { PATHS } from '@/paths';
import { ExportAnalysisDialog } from '@/components/ExportAnalysisDialog';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function Navbar() {
  return (
    <header className="bg-primary text-primary-foreground shadow-sm">
      <div className="flex h-14 items-center justify-between px-6">
        <Link to={PATHS.home} className="flex items-center gap-2">
          <span className="text-lg font-semibold tracking-tight hover:underline">
            MassDOT Cross-Section Reallocation Tool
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
  );
}
