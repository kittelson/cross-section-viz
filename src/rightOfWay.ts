import { z } from 'zod';
import {
  MAX_CUSTOM_STREET_WIDTH_IMPERIAL,
  MIN_CUSTOM_STREET_WIDTH_IMPERIAL,
} from '@/streetmix/client/src/streets/constants';
import { normalizeStreetWidth } from '@/streetmix/client/src/streets/width';
import { SETTINGS_UNITS_IMPERIAL } from '@/streetmix/client/src/users/constants';
import { processWidthInput } from '@/streetmix/client/src/util/width_units';
import {
  convertImperialMeasurementToMetric as ftToM,
  convertMetricMeasurementToImperial as mToFt,
} from '@/streetmix/packages/utils/src';

// Streetmix's custom street width limits, which it keeps in meters.
export const MIN_RIGHT_OF_WAY_FT = Math.round(
  mToFt(MIN_CUSTOM_STREET_WIDTH_IMPERIAL),
);
export const MAX_RIGHT_OF_WAY_FT = Math.round(
  mToFt(MAX_CUSTOM_STREET_WIDTH_IMPERIAL),
);

export const RIGHT_OF_WAY_FT_SCHEMA = z
  .number({ error: 'Enter the right-of-way width.' })
  .min(MIN_RIGHT_OF_WAY_FT, {
    error: `Right-of-way must be at least ${MIN_RIGHT_OF_WAY_FT} ft.`,
  })
  .max(MAX_RIGHT_OF_WAY_FT, {
    error: `Right-of-way must be at most ${MAX_RIGHT_OF_WAY_FT} ft.`,
  });

export function isRightOfWayInRange(widthFt: number) {
  return RIGHT_OF_WAY_FT_SCHEMA.safeParse(widthFt).success;
}

// Rounds a valid width to Streetmix's width resolution.
export function normalizeRightOfWayFt(widthFt: number) {
  return mToFt(normalizeStreetWidth(ftToM(widthFt), SETTINGS_UNITS_IMPERIAL));
}

// Reads width text such as 12.5, 12' 6" or 12ft as feet. Minus signs are
// dropped, as in Streetmix.
export function parseWidthFt(text: string) {
  return mToFt(processWidthInput(text, SETTINGS_UNITS_IMPERIAL));
}

// The width of an alternative: the existing right-of-way plus its offset.
export function getAlternativeWidthFt(
  baseRightOfWayFt: number,
  additionalRightOfWayFt: number,
) {
  return Number((baseRightOfWayFt + additionalRightOfWayFt).toFixed(3));
}
