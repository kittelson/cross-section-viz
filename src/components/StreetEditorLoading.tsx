import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StreetEditorLoading({ className }: { className?: string }) {
  return (
    <div
      role="status"
      className={cn(
        'relative flex h-full w-full items-center justify-center rounded-lg border bg-muted font-sans text-sm text-muted-foreground',
        className,
      )}
    >
      <LoaderCircle aria-hidden className="size-6 animate-spin" />
      <span className="absolute inset-x-0 top-1/2 mt-6 text-center">
        Loading street editor…
      </span>
    </div>
  );
}
