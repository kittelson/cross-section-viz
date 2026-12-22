import { z } from 'zod';
import {
  MAX_CUSTOM_STREET_WIDTH_IMPERIAL,
  MIN_CUSTOM_STREET_WIDTH_IMPERIAL,
} from '@/streetmix/client/src/streets/constants';
import { normalizeStreetWidth } from '@/streetmix/client/src/streets/width';
import { SETTINGS_UNITS_IMPERIAL } from '@/streetmix/client/src/users/constants';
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

// Rounds a valid width to Streetmix's width resolution.
export function normalizeRightOfWayFt(widthFt: number) {
  return mToFt(normalizeStreetWidth(ftToM(widthFt), SETTINGS_UNITS_IMPERIAL));
}
