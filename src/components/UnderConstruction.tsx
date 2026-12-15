import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function UnderConstruction({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      {children}
      <div className="pointer-events-none absolute top-0 right-0 z-10 size-36 overflow-hidden rounded-tr-lg">
        <p className="absolute top-[46px] -right-[42px] w-[200px] rotate-45 border-y-2 border-black bg-orange-500 py-0.5 text-center text-xs font-bold tracking-wide text-black uppercase">
          Under Construction
        </p>
      </div>
    </div>
  );
}
