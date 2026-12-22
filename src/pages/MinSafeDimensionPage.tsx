import { useAtomValue } from 'jotai';
import { EXISTING_CROSS_SECTION_ATOM, MIN_SAFE_DIMENSION_ATOM } from '@/atoms';
import { BottomNavButtons } from '@/components/BottomNavButtons';
import { MinSafeDimensionDoesNotFit } from '@/components/MinSafeDimensionDoesNotFit';
import { MinSafeDimensionFits } from '@/components/MinSafeDimensionFits';
import { MIN_DIMENSION_WIDTH_FT } from '@/lib/utils';
import { PATHS } from '@/paths';
import { useRaiseFurthestStep } from '@/useRaiseFurthestStep';
import {
  getRemainingRightOfWayFt,
  isRowSmallerThanMinSafeDimension,
} from '@/minSafeDimension';

export function MinSafeDimensionPage() {
  const raiseFurthestStep = useRaiseFurthestStep();
  const rightOfWayFt = useAtomValue(EXISTING_CROSS_SECTION_ATOM).street.width;
  const { selectedOption } = useAtomValue(MIN_SAFE_DIMENSION_ATOM);

  const remainingRightOfWayFt = getRemainingRightOfWayFt(rightOfWayFt);
  const summaryProps = {
    minDimensionWidthFt: MIN_DIMENSION_WIDTH_FT,
    rightOfWayFt,
    remainingRightOfWayFt,
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">
        Minimum Safe Dimension
      </h1>
      <p className="mt-2 max-w-5xl text-muted-foreground">
        This cross-section provides the minimum safe travel width for
        pedestrians, cyclists, motorists, transit, and freight. It does not
        include turn lanes or parking lanes, just the minimum space needed for
        all modes to travel safely. Now let&apos;s decide how to use the
        remaining right-of-way.
      </p>
      {remainingRightOfWayFt > 0 ? (
        <MinSafeDimensionFits {...summaryProps} />
      ) : (
        <MinSafeDimensionDoesNotFit {...summaryProps} />
      )}
      <BottomNavButtons
        backTo={PATHS.projectDetails}
        continueTo={PATHS.editCrossSection}
        onContinueClick={() => raiseFurthestStep(PATHS.editCrossSection)}
        continueDisabled={
          isRowSmallerThanMinSafeDimension(rightOfWayFt) &&
          selectedOption == null
        }
      />
    </div>
  );
}
