import { useIntl } from 'react-intl';
import { getBoundaryItem } from '@/streetmix/packages/parts/src';
import type { BoundaryPosition } from '@/streetmix/packages/types/src';
import { prettifyHeight } from '@/streetmix/client/src/boundary';
import { MAX_BUILDING_HEIGHT } from '@/streetmix/client/src/segments/constants';
import { useDispatch, useSelector } from '@/streetmix/client/src/store/hooks';
import { segmentsChanged } from '@/streetmix/client/src/store/actions/street';
import {
  addBuildingFloor,
  removeBuildingFloor,
  setBuildingFloorValue,
  setBuildingVariant,
} from '@/streetmix/client/src/store/slices/street';
import { StepperField } from '@/components/StepperField';
import { VariantGroup } from '@/components/VariantGroup';

function FloorsField({ position }: { position: BoundaryPosition }) {
  const dispatch = useDispatch();
  const intl = useIntl();
  const { variant, floors } = useSelector(
    (state) => state.street.boundary[position],
  );
  const units = useSelector((state) => state.street.units);
  const locale = useSelector((state) => state.locale.locale);
  const hasFloors = getBoundaryItem(variant).hasFloors;

  return (
    <StepperField
      label="Floors"
      value={hasFloors ? String(floors) : ''}
      disabled={!hasFloors}
      description={
        hasFloors
          ? prettifyHeight(
              variant,
              position,
              floors,
              units,
              locale,
              intl.formatMessage,
            )
          : 'This edge has no building height.'
      }
      decreaseLabel="Remove a floor"
      increaseLabel="Add a floor"
      onStep={(grow) =>
        dispatch(
          grow ? addBuildingFloor(position) : removeBuildingFloor(position),
        )
      }
      onCommit={(text) => {
        const count = Number.parseInt(text, 10);
        if (count >= 1 && count <= MAX_BUILDING_HEIGHT) {
          dispatch(setBuildingFloorValue(position, String(count)));
        }
      }}
    />
  );
}

export function BoundaryFields({ position }: { position: BoundaryPosition }) {
  const dispatch = useDispatch();
  const variant = useSelector(
    (state) => state.street.boundary[position].variant,
  );

  return (
    <div className="grid gap-4">
      <VariantGroup
        set="boundary"
        value={variant}
        onValueChange={(value) => {
          dispatch(setBuildingVariant(position, value));
          void dispatch(segmentsChanged());
        }}
      />
      <FloorsField position={position} />
    </div>
  );
}
