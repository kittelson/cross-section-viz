import { IconAlertTriangle } from '@tabler/icons-react';
import { getSegmentInfo, SliceTypes } from '@/streetmix/packages/parts/src';
import {
  convertMetricMeasurementToImperial,
  stringifyMeasurementValue,
} from '@/streetmix/packages/utils/src';
import { getVariantInfo } from '@/streetmix/client/src/segments/variant_utils';
import {
  RESIZE_TYPE_TYPING,
  resizeSegment,
} from '@/streetmix/client/src/segments/resizing';
import { useDispatch, useSelector } from '@/streetmix/client/src/store/hooks';
import {
  incrementSegmentWidth,
  removeSegmentAction,
  segmentsChanged,
} from '@/streetmix/client/src/store/actions/street';
import { changeSegmentVariant } from '@/streetmix/client/src/store/slices/street';
import { SETTINGS_UNITS_IMPERIAL } from '@/streetmix/client/src/users/constants';
import { processWidthInput } from '@/streetmix/client/src/util/width_units';
import { Button } from '@/components/ui/button';
import { StepperField } from '@/components/StepperField';
import { VariantGroup } from '@/components/VariantGroup';

type SliceWarningFlags = Record<string, boolean | undefined>;

// One shared object, so the selector returns the same value when a slice
// has no warnings.
const noWarnings: SliceWarningFlags = {};

function getWarningMessages(
  warnings: SliceWarningFlags,
  sliceType: string,
): string[] {
  const messages: string[] = [];
  const owner = getSegmentInfo(sliceType).owner;
  if (warnings.dangerousExisting) {
    messages.push('This is a dangerous existing condition.');
  }
  if (warnings.outOfBounds) {
    messages.push('This doesn’t fit within the street.');
  }
  if (warnings.tooNarrow) messages.push('This may not be wide enough.');
  if (warnings.tooWide) messages.push('This may be too wide.');
  if (warnings.slopeBermExceeded && owner === SliceTypes.NATURE) {
    messages.push('This may be too steep for vegetation.');
  } else if (warnings.slopePathExceeded && owner === SliceTypes.PEDESTRIAN) {
    messages.push('This may be too steep for people.');
  } else if (warnings.slopeBermExceeded || warnings.slopePathExceeded) {
    messages.push('This may be too steep.');
  }
  return messages;
}

function WidthField({ index }: { index: number }) {
  const dispatch = useDispatch();
  const width = useSelector((state) => state.street.segments[index].width);
  const units = useSelector((state) => state.street.units);
  const locale = useSelector((state) => state.locale.locale);
  const isImperial = units === SETTINGS_UNITS_IMPERIAL;
  const value = stringifyMeasurementValue(
    isImperial ? convertMetricMeasurementToImperial(width) : width,
    units,
    locale,
  );

  return (
    <StepperField
      label={isImperial ? 'Width (ft)' : 'Width (m)'}
      value={value}
      description="Hold Shift with − or + for a finer step."
      decreaseLabel="Narrower"
      increaseLabel="Wider"
      onStep={(grow, precise) =>
        void dispatch(incrementSegmentWidth(index, grow, precise))
      }
      onCommit={(text) => {
        const meters = processWidthInput(text, units);
        if (meters) resizeSegment(index, RESIZE_TYPE_TYPING, meters, units);
      }}
    />
  );
}

function SliceWarnings({ index }: { index: number }) {
  const slice = useSelector((state) => state.street.segments[index]);
  const warnings = useSelector(
    (state) => state.warnings.slices[slice.id] ?? noWarnings,
  );
  const messages = getWarningMessages(warnings, slice.type);

  return (
    <div aria-live="polite">
      {messages.length > 0 && (
        <ul className="grid gap-1 rounded-md border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
          {messages.map((message) => (
            <li key={message} className="flex gap-1.5">
              <IconAlertTriangle className="size-4 shrink-0" aria-hidden />
              {message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type SliceFieldsProps = {
  index: number;
  /** Called after the slice is removed, to put focus somewhere useful. */
  onRemoved: () => void;
};

export function SliceFields({ index, onRemoved }: SliceFieldsProps) {
  const dispatch = useDispatch();
  const slice = useSelector((state) => state.street.segments[index]);
  const sets = (getSegmentInfo(slice.type).variants ?? []).filter(Boolean);
  const current = getVariantInfo(slice.type, slice.variantString);

  return (
    <div className="grid gap-4">
      {sets.map((set) => (
        <VariantGroup
          key={set}
          set={set}
          value={current[set]}
          onValueChange={(value) => {
            dispatch(changeSegmentVariant(index, set, value));
            void dispatch(segmentsChanged());
          }}
        />
      ))}
      <WidthField index={index} />
      <SliceWarnings index={index} />
      <Button
        type="button"
        variant="destructive"
        className="justify-self-start"
        onClick={() => {
          void dispatch(removeSegmentAction(index));
          onRemoved();
        }}
      >
        Delete segment
      </Button>
    </div>
  );
}
