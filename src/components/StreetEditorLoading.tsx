import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StreetEditorLoading({ className }: { className?: string }) {
  return (
    <div
      role="status"
      className={cn(
        'flex h-full w-full flex-col items-center justify-center gap-2 rounded-lg border bg-muted font-sans text-sm text-muted-foreground',
        className,
      )}
    >
      <LoaderCircle aria-hidden className="size-6 animate-spin" />
      Loading street editor…
    </div>
  );
}
