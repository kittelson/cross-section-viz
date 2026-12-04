import { getVariantInfo } from '@/streetmix/client/src/segments/variant_utils';
import { SETTINGS_UNITS_IMPERIAL } from '@/streetmix/client/src/users/constants';
import {
  convertImperialMeasurementToMetric as ftToM,
  convertMetricMeasurementToImperial as mToFt,
} from '@/streetmix/packages/utils/src';
import type {
  Segment as StreetmixSegment,
  StreetBoundary,
  StreetState,
} from '@/streetmix/packages/types/src';
import { STREET_SCHEMA, type Boundary, type Street } from '@/schema/street';

// Fields left out keep their value in Streetmix's store. Units are set because
// the store starts in metric.
export function convertToStreetmix(street: Street): Partial<StreetState> {
  return {
    schemaVersion: street.schemaVersion,
    width: ftToM(street.width),
    segments: street.segments.map((segment): StreetmixSegment => ({
      ...segment,
      width: ftToM(segment.width),
      elevation: ftToM(segment.elevation),
      slope: { ...segment.slope, values: segment.slope.values.map(ftToM) },
      variant: getVariantInfo(segment.type, segment.variantString),
    })),
    boundary: {
      left: boundaryToStreetmix(street.boundary.left),
      right: boundaryToStreetmix(street.boundary.right),
    },
    units: SETTINGS_UNITS_IMPERIAL,
  };
}

export function convertFromStreetmix(street: StreetState): Street {
  return STREET_SCHEMA.parse({
    schemaVersion: street.schemaVersion,
    width: mToFt(street.width),
    segments: street.segments.map((segment) => ({
      id: segment.id,
      type: segment.type,
      variantString: segment.variantString,
      width: mToFt(segment.width),
      elevation: mToFt(segment.elevation),
      ...(segment.elevationChanged === true && { elevationChanged: true }),
      slope: segment.slope.on
        ? { on: true, values: segment.slope.values.map(mToFt) }
        : { on: false, values: [] },
      ...(segment.label !== undefined && { label: segment.label }),
    })),
    boundary: {
      left: boundaryFromStreetmix(street.boundary.left),
      right: boundaryFromStreetmix(street.boundary.right),
    },
  });
}

function boundaryToStreetmix(boundary: Boundary): StreetBoundary {
  return { ...boundary, elevation: ftToM(boundary.elevation) };
}

function boundaryFromStreetmix(boundary: StreetBoundary): Boundary {
  return {
    id: boundary.id,
    variant: boundary.variant,
    floors: boundary.floors,
    elevation: mToFt(boundary.elevation),
  };
}
