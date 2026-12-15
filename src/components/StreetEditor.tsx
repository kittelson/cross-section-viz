import { lazy, Suspense, type ComponentProps } from 'react';
import { StreetEditorLoading } from '@/components/StreetEditorLoading';
import { UnderConstruction } from '@/components/UnderConstruction';
import { cn } from '@/lib/utils';

const LazyStreetEditor = lazy(() =>
  import('@/streetmix/StreetEditor').then((m) => ({ default: m.StreetEditor })),
);

type StreetEditorProps = ComponentProps<typeof LazyStreetEditor> & {
  className?: string;
};

// Sets the editor's size for every step that shows it.
export function StreetEditor({ className, ...props }: StreetEditorProps) {
  return (
    <UnderConstruction
      className={cn('h-[clamp(480px,55vh,640px)] w-full', className)}
    >
      <Suspense fallback={<StreetEditorLoading />}>
        <LazyStreetEditor
          loadingIndicator={<StreetEditorLoading className="border-0" />}
          {...props}
        />
      </Suspense>
    </UnderConstruction>
  );
}
