import { lazy, Suspense, type ComponentProps } from 'react';
import { StreetEditorLoading } from '@/components/StreetEditorLoading';
import { cn } from '@/lib/utils';

const LazyStreetImage = lazy(() =>
  import('@/streetmix/StreetImage').then((m) => ({ default: m.StreetImage })),
);

type StreetImageProps = Omit<
  ComponentProps<typeof LazyStreetImage>,
  'loadingIndicator'
>;

export function StreetImage({ className, ...props }: StreetImageProps) {
  const loading = (
    <StreetEditorLoading
      label="Loading cross section…"
      className="aspect-[2/1] border-0"
    />
  );
  return (
    <Suspense fallback={<div className={cn(className)}>{loading}</div>}>
      <LazyStreetImage
        className={className}
        loadingIndicator={loading}
        {...props}
      />
    </Suspense>
  );
}
