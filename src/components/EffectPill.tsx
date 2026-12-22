import { cn } from 'cn';
import { GOAL_ICONS } from '@/lib/iconHelpers';
import {
  getImpactGradeMagnitude,
  type ImpactEffect,
  type ImpactGoalKey,
} from '@/suggestedEdits';

const pillWidthClass: Record<number, string> = {
  1: 'w-10',
  1.5: 'w-14',
  2: 'w-16',
  2.5: 'w-20',
  3: 'w-24',
};

export function EffectPill({
  goal,
  title,
  effect,
  variant,
}: {
  goal: ImpactGoalKey;
  title: string;
  effect: ImpactEffect;
  variant: 'positive' | 'adverse' | 'muted';
}) {
  const magnitude = getImpactGradeMagnitude(effect.score);
  const GoalIcon = GOAL_ICONS[goal];

  return (
    <span
      title={title}
      className={cn(
        'inline-flex h-8 items-center justify-center gap-1 rounded-md px-2 text-xs font-medium',
        pillWidthClass[magnitude] ?? 'w-16',
        variant === 'positive' &&
          'border-1 border-emerald-600 bg-background text-emerald-600',
        variant === 'adverse' &&
          'border-1 border-destructive bg-background text-destructive',
        variant === 'muted' &&
          'border-1 border-border bg-muted text-muted-foreground',
      )}
    >
      <GoalIcon className="size-4" />
    </span>
  );
}
