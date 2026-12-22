import type { ReactNode } from 'react';
import { GoalEffectsDetails } from '@/components/GoalEffectsDetails';
import {
  GoalEffectsSummary,
  type GoalEffect,
} from '@/components/GoalEffectsSummary';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { MEASURE_MODE_ICONS } from '@/lib/iconHelpers';
import { PROJECT_GOAL_OPTIONS } from '@/projectDetails';
import {
  getSuggestedEditMode,
  isPositiveImpactGrade,
  type ImpactGoalKey,
  type SuggestedEditRow,
} from '@/suggestedEdits';

function getGoalEffects(
  row: SuggestedEditRow,
  selectedGoals: ImpactGoalKey[],
): GoalEffect[] {
  const selectedGoalSet = new Set(selectedGoals);
  return PROJECT_GOAL_OPTIONS.flatMap((goal) =>
    row[goal.name].map((effect) => ({
      goal: goal.name,
      label: goal.label,
      effect,
      isSelected: selectedGoalSet.has(goal.name),
    })),
  );
}

export function SuggestedEditDialog({
  row,
  selectedGoals,
  children,
}: {
  row: SuggestedEditRow;
  selectedGoals: ImpactGoalKey[];
  children: ReactNode;
}) {
  const mode = getSuggestedEditMode(row.measure);
  const ModeIcon = MEASURE_MODE_ICONS[mode];
  const goalEffects = getGoalEffects(row, selectedGoals);
  const positiveEffects = goalEffects.filter(({ effect }) =>
    isPositiveImpactGrade(effect.score),
  );
  const adverseEffects = goalEffects.filter(
    ({ effect }) => !isPositiveImpactGrade(effect.score),
  );
  const neutralGoals = PROJECT_GOAL_OPTIONS.map((goal) => goal.name).filter(
    (goal) => row[goal].length === 0,
  );

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-muted-foreground" aria-hidden>
              <ModeIcon className="h-5 w-5" />
            </span>
            {row.measure}
          </DialogTitle>
          <DialogDescription>
            Detailed goal effects for this suggested edit.
          </DialogDescription>
        </DialogHeader>
        <GoalEffectsSummary
          positiveEffects={positiveEffects}
          adverseEffects={adverseEffects}
          neutralGoals={neutralGoals}
        />
        <div className="border-t pt-4">
          <GoalEffectsDetails row={row} selectedGoals={selectedGoals} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
