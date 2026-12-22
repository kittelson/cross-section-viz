import { StreetImage } from '@/components/StreetImage';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Street } from '@/schema/street';

function formatCreatedAt(createdAt: string): string {
  return new Date(createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatAlternativeCount(count: number): string {
  return count === 1 ? '1 alternative' : `${count} alternatives`;
}

export function ActiveAnalysisCard({
  community,
  roadwayName,
  street,
  alternativeCount,
  createdAt,
  onContinue,
}: {
  community: string;
  roadwayName: string;
  street: Street;
  alternativeCount: number;
  createdAt: string | null;
  onContinue: () => void;
}) {
  const title = roadwayName.trim() || 'Untitled roadway';
  const communityLabel = community.trim() || 'Community not entered';

  return (
    <Card className="mt-10">
      <CardHeader className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
        <div className="flex min-w-0 gap-4">
          <CardTitle>{title}</CardTitle>
          <CardDescription>{communityLabel}</CardDescription>
        </div>
        <CardAction className="static col-auto row-auto max-w-full justify-self-start text-xs leading-relaxed text-muted-foreground sm:text-right">
          <p className="flex flex-wrap gap-x-3 gap-y-1 sm:justify-end">
            {createdAt && <span>Created {formatCreatedAt(createdAt)}</span>}
            <span>{formatAlternativeCount(alternativeCount)}</span>
          </p>
        </CardAction>
      </CardHeader>
      <CardContent>
        <StreetImage
          street={street}
          label="Existing cross-section"
          className="mx-auto max-h-60 w-full"
        />
      </CardContent>
      <CardFooter>
        <Button
          type="button"
          size="lg"
          className="h-12 px-6 text-base"
          onClick={onContinue}
        >
          Continue analysis
        </Button>
      </CardFooter>
    </Card>
  );
}
