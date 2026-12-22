import { Check, Square } from 'lucide-react';
import { cn } from 'cn';
import { GOAL_ICONS } from '@/lib/iconHelpers';
import { PROJECT_GOAL_OPTIONS } from '@/projectDetails';
import {
  IMPACT_GRADE_TO_LABEL,
  isPositiveImpactGrade,
  type ImpactGoalKey,
  type SuggestedEditRow,
} from '@/suggestedEdits';

export function GoalEffectsDetails({
  row,
  selectedGoals,
}: {
  row: SuggestedEditRow;
  selectedGoals: ImpactGoalKey[];
}) {
  const selectedGoalSet = new Set(selectedGoals);

  return (
    <div className="grid grid-cols-[repeat(5,minmax(10rem,1fr))] gap-3 overflow-x-auto">
      {PROJECT_GOAL_OPTIONS.map((goal) => {
        const selected = selectedGoalSet.has(goal.name);
        const effects = row[goal.name];
        const GoalIcon = GOAL_ICONS[goal.name];

        return (
          <section
            key={goal.name}
            className={cn(
              'flex min-w-40 flex-col gap-2',
              !selected && 'text-muted-foreground',
            )}
          >
            <h3 className="flex items-center gap-1.5 text-sm font-medium">
              <GoalIcon className="size-4 shrink-0" aria-hidden />
              {goal.label}
            </h3>
            {selected ? (
              <span
                className={cn(
                  'inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
                  selected
                    ? 'border border-foreground/15 bg-background text-foreground'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                Project goal
                <Check className="size-3.5" aria-hidden />
                <span className="sr-only">
                  {selected ? 'selected' : 'not selected'}
                </span>
              </span>
            ) : (
              <span className="h-5" aria-hidden />
            )}
            {effects.length ? (
              effects.map((effect, index) => {
                const positive = isPositiveImpactGrade(effect.score);
                return (
                  <div
                    key={`${goal.name}-detail-${index}`}
                    className={cn(
                      'rounded-lg border px-3 py-2 text-sm',
                      selected
                        ? positive
                          ? 'border-emerald-600'
                          : 'border-destructive'
                        : 'border-border',
                    )}
                  >
                    <p
                      className={cn(
                        'font-medium',
                        selected &&
                          (positive ? 'text-emerald-600' : 'text-destructive'),
                      )}
                    >
                      {IMPACT_GRADE_TO_LABEL[effect.score]}
                    </p>
                    <p className="mt-1 text-pretty">
                      {effect.description || 'No description provided.'}
                    </p>
                    {effect.additionalMarkers?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {effect.additionalMarkers.map((marker) => (
                          <span
                            key={marker.label}
                            title={marker.helperText}
                            className="rounded-full border border-border bg-background/70 px-2 py-0.5 text-xs text-muted-foreground"
                          >
                            {marker.label}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })
            ) : (
              <p className="text-sm">No significant effect</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
