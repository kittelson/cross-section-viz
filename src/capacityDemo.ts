import { z } from 'zod';

export const capacityDemoHours = Array.from({ length: 24 }, (_, hour) => hour);

export const capacityDemoDirections = [
  'northbound',
  'southbound',
  'eastbound',
  'westbound',
] as const;

export const capacityDemoMovements = ['left', 'thru', 'right'] as const;

type MovementCountsForm = {
  left: number | null;
  thru: number | null;
  right: number | null;
};

export type TurningHourForm = {
  hour: number;
  northbound: MovementCountsForm;
  southbound: MovementCountsForm;
  eastbound: MovementCountsForm;
  westbound: MovementCountsForm;
};

export function formatCapacityDemoHour(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`;
}

export const primaryCorridorDirectionValues = [
  'northSouth',
  'eastWest',
] as const;

export const primaryCorridorDirectionOptions = [
  { value: 'northSouth', label: 'Northbound/Southbound' },
  { value: 'eastWest', label: 'Eastbound/Westbound' },
] as const;

export const capacityControlTypeValues = [
  'signal',
  'rab1entry1circ',
  'rab1entry2circ',
  'rab2entry2circ',
] as const;

export const capacityControlTypeOptions = [
  {
    value: 'signal',
    label: 'Signal',
    saturationFlowRate: 1800,
  },
  {
    value: 'rab1entry1circ',
    label: 'One-Lane Entry with One Circulating Lane Roundabout',
    saturationFlowRate: null,
  },
  {
    value: 'rab1entry2circ',
    label: 'One-Lane Entry with Two Circulating Lanes Roundabout',
    saturationFlowRate: null,
  },
  {
    value: 'rab2entry2circ',
    label: 'Two-Lane Entry with Two Circulating Lanes Roundabout',
    saturationFlowRate: null,
  },
] as const;

export function getCorridorDirectionLabels(
  direction: (typeof primaryCorridorDirectionValues)[number] | '',
) {
  if (direction === 'eastWest') {
    return { primary: 'Eastbound', opposite: 'Westbound' };
  }
  if (direction === 'northSouth') {
    return { primary: 'Northbound', opposite: 'Southbound' };
  }
  return { primary: 'Primary', opposite: 'Opposite' };
}

export function getSaturationFlowRate(
  controlType: (typeof capacityControlTypeValues)[number] | '',
) {
  return (
    capacityControlTypeOptions.find((option) => option.value === controlType)
      ?.saturationFlowRate ?? null
  );
}

export function isRoundaboutControlType(
  controlType: (typeof capacityControlTypeValues)[number] | '' | null | undefined,
): controlType is
  | 'rab1entry1circ'
  | 'rab1entry2circ'
  | 'rab2entry2circ' {
  return (
    controlType === 'rab1entry1circ' ||
    controlType === 'rab1entry2circ' ||
    controlType === 'rab2entry2circ'
  );
}

export type CapacityApproachDirection =
  (typeof capacityDemoDirections)[number];

/** Primary = NB/EB, opposite = SB/WB — same mapping as Main Input E28/I28. */
export function getApproachDirection(
  corridorDirection:
    | (typeof primaryCorridorDirectionValues)[number]
    | ''
    | null
    | undefined,
  side: 'primary' | 'opposite',
): CapacityApproachDirection | null {
  if (corridorDirection === 'northSouth') {
    return side === 'primary' ? 'northbound' : 'southbound';
  }
  if (corridorDirection === 'eastWest') {
    return side === 'primary' ? 'eastbound' : 'westbound';
  }
  return null;
}

export function calculateGcRatio(
  greenTimeSec: number | null | undefined,
  cycleLengthSec: number | null | undefined,
) {
  if (
    greenTimeSec == null ||
    cycleLengthSec == null ||
    cycleLengthSec <= 0 ||
    greenTimeSec <= 0
  ) {
    return null;
  }
  // Matches Signal Timing VBA: Round(green / cycle, 2)
  return Math.round((greenTimeSec / cycleLengthSec) * 100) / 100;
}

function movementOrZero(value: number | null | undefined) {
  return value ?? 0;
}

/**
 * Conflicting circulating volume for an entry approach.
 * Matches RAB Calc Existing/Proposed row labels (E8/L8/S8/Z8).
 */
export function calculateConflictingVolume(
  hour: TurningHourForm | null | undefined,
  approach: CapacityApproachDirection,
) {
  if (!hour) {
    return null;
  }

  switch (approach) {
    case 'northbound':
      // SBL + EBL + EBT
      return (
        movementOrZero(hour.southbound.left) +
        movementOrZero(hour.eastbound.left) +
        movementOrZero(hour.eastbound.thru)
      );
    case 'southbound':
      // NBL + WBL + WBT
      return (
        movementOrZero(hour.northbound.left) +
        movementOrZero(hour.westbound.left) +
        movementOrZero(hour.westbound.thru)
      );
    case 'eastbound':
      // WBL + SBL + SBT
      return (
        movementOrZero(hour.westbound.left) +
        movementOrZero(hour.southbound.left) +
        movementOrZero(hour.southbound.thru)
      );
    case 'westbound':
      // EBL + NBL + NBT
      return (
        movementOrZero(hour.eastbound.left) +
        movementOrZero(hour.northbound.left) +
        movementOrZero(hour.northbound.thru)
      );
  }
}

/**
 * Roundabout entry capacity from RAB Calc sheets:
 * 1×1: 1380·e^(-1.02e-3·Vc)
 * 1×2: 1420·e^(-0.85e-3·Vc)
 * 2×2: 1420·e^(-0.85e-3·Vc) + 1350·e^(-0.92e-3·Vc)
 * Main Input VBA rounds the sheet value to 0 decimals when writing capacity.
 */
export function calculateRoundaboutCapacity({
  controlType,
  conflictingVolume,
}: {
  controlType: 'rab1entry1circ' | 'rab1entry2circ' | 'rab2entry2circ';
  conflictingVolume: number;
}) {
  if (!Number.isFinite(conflictingVolume) || conflictingVolume < 0) {
    return null;
  }

  switch (controlType) {
    case 'rab1entry1circ':
      return Math.round(1380 * Math.exp(-1.02e-3 * conflictingVolume));
    case 'rab1entry2circ':
      return Math.round(1420 * Math.exp(-0.85e-3 * conflictingVolume));
    case 'rab2entry2circ':
      return Math.round(
        1420 * Math.exp(-0.85e-3 * conflictingVolume) +
          1350 * Math.exp(-0.92e-3 * conflictingVolume),
      );
  }
}

/**
 * Auto-capacity with optional override (blue cells in the spreadsheet).
 * Signal (Main Input VBA): saturationFlowRate × thruLanes × g/C
 * Roundabout: RAB Calc exponential formulas from conflicting turning volumes
 */
export function calculateApproachCapacity({
  controlType,
  saturationFlowRate,
  thruLanes,
  gcRatio,
  enteredCapacity,
  conflictingVolume,
}: {
  controlType?: (typeof capacityControlTypeValues)[number] | '' | null;
  saturationFlowRate: number | null | undefined;
  thruLanes: number | null | undefined;
  gcRatio: number | null | undefined;
  enteredCapacity: number | null | undefined;
  conflictingVolume?: number | null;
}) {
  if (enteredCapacity != null) {
    return enteredCapacity;
  }

  if (isRoundaboutControlType(controlType)) {
    if (conflictingVolume == null) {
      return null;
    }
    return calculateRoundaboutCapacity({
      controlType,
      conflictingVolume,
    });
  }

  if (
    saturationFlowRate == null ||
    saturationFlowRate <= 0 ||
    thruLanes == null ||
    thruLanes <= 0 ||
    gcRatio == null ||
    gcRatio <= 0
  ) {
    return null;
  }
  return Math.round(saturationFlowRate * thruLanes * gcRatio);
}

const requiredCount = z
  .number({ error: 'This field is required.' })
  .int({ error: 'Enter a whole number.' })
  .min(0)
  .max(100000);

const optionalCount = z
  .number({ error: 'Enter a value.' })
  .int({ error: 'Enter a whole number.' })
  .min(0)
  .max(100000)
  .nullish();

const optionalCapacity = z
  .number({ error: 'Enter capacity.' })
  .int({ error: 'Capacity must be a whole number.' })
  .min(0)
  .max(10000)
  .nullish();

const optionalMovementCountsSchema = z.object({
  left: optionalCount,
  thru: optionalCount,
  right: optionalCount,
});

const turningHourSchema = z.object({
  hour: z.number().int().min(0).max(23),
  northbound: optionalMovementCountsSchema,
  southbound: optionalMovementCountsSchema,
  eastbound: optionalMovementCountsSchema,
  westbound: optionalMovementCountsSchema,
});

const signalTimingHourSchema = z.object({
  hour: z.number().int().min(0).max(23),
  existingPrimaryGreen: z
    .number({ error: 'Enter green time.' })
    .min(0)
    .max(1000),
  existingPrimaryCycle: z
    .number({ error: 'Enter cycle length.' })
    .min(0)
    .max(1000),
  proposedPrimaryGreen: z
    .number({ error: 'Enter green time.' })
    .min(0)
    .max(1000),
  proposedPrimaryCycle: z
    .number({ error: 'Enter cycle length.' })
    .min(0)
    .max(1000),
  existingOppositeGreen: z
    .number({ error: 'Enter green time.' })
    .min(0)
    .max(1000),
  existingOppositeCycle: z
    .number({ error: 'Enter cycle length.' })
    .min(0)
    .max(1000),
  proposedOppositeGreen: z
    .number({ error: 'Enter green time.' })
    .min(0)
    .max(1000),
  proposedOppositeCycle: z
    .number({ error: 'Enter cycle length.' })
    .min(0)
    .max(1000),
});

const scenarioConfigSchema = z.object({
  controlType: z.union([
    z.enum(capacityControlTypeValues),
    z.literal(''),
  ]),
  thruLanesPrimary: z
    .number({ error: 'Enter thru lanes.' })
    .int()
    .min(1)
    .max(10)
    .nullish(),
  thruLanesOpposite: z
    .number({ error: 'Enter thru lanes.' })
    .int()
    .min(1)
    .max(10)
    .nullish(),
});

const hourlyCapacitySchema = z.object({
  hour: z.number().int().min(0).max(23),
  existingPrimaryCapacity: optionalCapacity,
  proposedPrimaryCapacity: optionalCapacity,
  existingOppositeCapacity: optionalCapacity,
  proposedOppositeCapacity: optionalCapacity,
});

const hourlyVolumeSchema = z.object({
  hour: z.number().int().min(0).max(23),
  existingPrimary: requiredCount,
  existingOpposite: requiredCount,
  proposedPrimary: requiredCount,
  proposedOpposite: requiredCount,
});

export const capacityDemoSchema = z.object({
  intersection: z.string(),
  analysisYear: z
    .number({ error: 'Enter a valid analysis year.' })
    .int()
    .min(1990)
    .max(2100)
    .nullish(),
  primaryCorridorDirection: z.enum(primaryCorridorDirectionValues, {
    error: 'Select the primary corridor direction.',
  }),
  existingVolume: z.array(turningHourSchema).length(24),
  proposedVolume: z.array(turningHourSchema).length(24),
  signalTiming: z.array(signalTimingHourSchema).length(24),
  existing: scenarioConfigSchema,
  proposed: scenarioConfigSchema,
  hourlyCapacity: z.array(hourlyCapacitySchema).length(24),
  hourlyVolume: z.array(hourlyVolumeSchema).length(24),
});

export type CapacityDemoFormValues = {
  intersection: string;
  analysisYear: number | null;
  primaryCorridorDirection:
    | (typeof primaryCorridorDirectionValues)[number]
    | '';
  existingVolume: TurningHourForm[];
  proposedVolume: TurningHourForm[];
  signalTiming: Array<{
    hour: number;
    existingPrimaryGreen: number | null;
    existingPrimaryCycle: number | null;
    proposedPrimaryGreen: number | null;
    proposedPrimaryCycle: number | null;
    existingOppositeGreen: number | null;
    existingOppositeCycle: number | null;
    proposedOppositeGreen: number | null;
    proposedOppositeCycle: number | null;
  }>;
  existing: {
    controlType: (typeof capacityControlTypeValues)[number] | '';
    thruLanesPrimary: number | null;
    thruLanesOpposite: number | null;
  };
  proposed: {
    controlType: (typeof capacityControlTypeValues)[number] | '';
    thruLanesPrimary: number | null;
    thruLanesOpposite: number | null;
  };
  hourlyCapacity: Array<{
    hour: number;
    existingPrimaryCapacity: number | null;
    proposedPrimaryCapacity: number | null;
    existingOppositeCapacity: number | null;
    proposedOppositeCapacity: number | null;
  }>;
  hourlyVolume: Array<{
    hour: number;
    existingPrimary: number | null;
    existingOpposite: number | null;
    proposedPrimary: number | null;
    proposedOpposite: number | null;
  }>;
};

export type CapacityDemo = z.infer<typeof capacityDemoSchema>;

function emptyMovements(): MovementCountsForm {
  return { left: null, thru: null, right: null };
}

function emptyTurningHours(): TurningHourForm[] {
  return capacityDemoHours.map((hour) => ({
    hour,
    northbound: emptyMovements(),
    southbound: emptyMovements(),
    eastbound: emptyMovements(),
    westbound: emptyMovements(),
  }));
}

function parseGridCell(raw: string) {
  const trimmed = raw.trim().replace(/,/g, '');
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function isHeaderRow(cells: string[]) {
  return cells.some((cell) => {
    const trimmed = cell.trim();
    if (!trimmed) {
      return false;
    }
    return Number.isNaN(Number(trimmed.replace(/,/g, '')));
  });
}

function isHourCell(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) {
    return false;
  }
  if (/^\d{1,2}:\d{2}/.test(trimmed)) {
    return true;
  }
  const parsed = Number(trimmed);
  return Number.isInteger(parsed) && parsed >= 0 && parsed <= 23;
}

/**
 * Parse a pasted 24×12 turning-movement grid (CSV/TSV/Excel clipboard).
 * Accepts an optional leading hour column and an optional header row.
 */
export function parseTurningMovementPaste(text: string):
  | { ok: true; rows: TurningHourForm[] }
  | { ok: false; error: string } {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim() !== '');

  if (!lines.length) {
    return { ok: false, error: 'Clipboard is empty.' };
  }

  let rows = lines.map((line) =>
    line.includes('\t') ? line.split('\t') : line.split(','),
  );

  if (rows[0] && isHeaderRow(rows[0])) {
    rows = rows.slice(1);
  }

  if (rows.length !== 24) {
    return {
      ok: false,
      error: `Expected 24 hour rows, found ${rows.length}.`,
    };
  }

  const hasHourColumn = rows.every(
    (row) => row.length === 13 && isHourCell(row[0] ?? ''),
  );
  if (hasHourColumn) {
    rows = rows.map((row) => row.slice(1));
  }

  if (rows.some((row) => row.length < 12)) {
    return {
      ok: false,
      error: 'Each row needs 12 movement values (NB/SB/EB/WB × Left/Thru/Right).',
    };
  }

  const parsedRows: TurningHourForm[] = rows.map((row, hour) => {
    const values = row.slice(0, 12).map(parseGridCell);
    return {
      hour,
      northbound: {
        left: values[0] ?? null,
        thru: values[1] ?? null,
        right: values[2] ?? null,
      },
      southbound: {
        left: values[3] ?? null,
        thru: values[4] ?? null,
        right: values[5] ?? null,
      },
      eastbound: {
        left: values[6] ?? null,
        thru: values[7] ?? null,
        right: values[8] ?? null,
      },
      westbound: {
        left: values[9] ?? null,
        thru: values[10] ?? null,
        right: values[11] ?? null,
      },
    };
  });

  return { ok: true, rows: parsedRows };
}

export type HourlyVolumeRow = CapacityDemoFormValues['hourlyVolume'][number];

function toVolumeCount(raw: string) {
  return parseGridCell(raw) ?? 0;
}

/**
 * Parse a pasted hourly-volume grid (CSV/TSV/Excel clipboard).
 * Accepts 24×4 (hour rows × volume columns) or 4×24 transposed,
 * plus an optional leading hour column and an optional header row.
 * Empty cells become 0.
 */
export function parseHourlyVolumePaste(text: string):
  | { ok: true; rows: HourlyVolumeRow[] }
  | { ok: false; error: string } {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim() !== '');

  if (!lines.length) {
    return { ok: false, error: 'Clipboard is empty.' };
  }

  let rows = lines.map((line) =>
    line.includes('\t') ? line.split('\t') : line.split(','),
  );

  if (rows[0] && isHeaderRow(rows[0])) {
    rows = rows.slice(1);
  }

  const width = Math.max(...rows.map((row) => row.length));

  // 4×24 transposed: four series rows across 24 hours
  if (rows.length === 4 && width >= 24) {
    const matrix = rows.map((row) => {
      const cells =
        row.length > 24 && !Number.isFinite(Number(row[0]?.replace(/,/g, '')))
          ? row.slice(1)
          : row;
      return cells.slice(0, 24).map(toVolumeCount);
    });

    if (matrix.some((row) => row.length < 24)) {
      return {
        ok: false,
        error: 'Transposed paste needs 4 rows × 24 hour columns.',
      };
    }

    return {
      ok: true,
      rows: capacityDemoHours.map((hour) => ({
        hour,
        existingPrimary: matrix[0]![hour]!,
        existingOpposite: matrix[1]![hour]!,
        proposedPrimary: matrix[2]![hour]!,
        proposedOpposite: matrix[3]![hour]!,
      })),
    };
  }

  if (rows.length !== 24) {
    return {
      ok: false,
      error: `Expected 24 hour rows (or 4 transposed rows), found ${rows.length}.`,
    };
  }

  if (rows.every((row) => row.length >= 5 && isHourCell(row[0] ?? ''))) {
    rows = rows.map((row) => row.slice(1));
  }

  if (rows.some((row) => row.length < 4)) {
    return {
      ok: false,
      error:
        'Each row needs 4 volume values (Existing primary/opposite, Proposed primary/opposite).',
    };
  }

  return {
    ok: true,
    rows: rows.map((row, hour) => {
      const values = row.slice(0, 4).map(toVolumeCount);
      return {
        hour,
        existingPrimary: values[0]!,
        existingOpposite: values[1]!,
        proposedPrimary: values[2]!,
        proposedOpposite: values[3]!,
      };
    }),
  };
}

export function createDefaultCapacityDemoValues(): CapacityDemoFormValues {
  return {
    intersection: '',
    analysisYear: null,
    primaryCorridorDirection: '',
    existingVolume: emptyTurningHours(),
    proposedVolume: emptyTurningHours(),
    signalTiming: capacityDemoHours.map((hour) => ({
      hour,
      existingPrimaryGreen: 60,
      existingPrimaryCycle: 120,
      proposedPrimaryGreen: 60,
      proposedPrimaryCycle: 120,
      existingOppositeGreen: 60,
      existingOppositeCycle: 120,
      proposedOppositeGreen: 60,
      proposedOppositeCycle: 120,
    })),
    existing: {
      controlType: '',
      thruLanesPrimary: null,
      thruLanesOpposite: null,
    },
    proposed: {
      controlType: '',
      thruLanesPrimary: null,
      thruLanesOpposite: null,
    },
    hourlyCapacity: capacityDemoHours.map((hour) => ({
      hour,
      existingPrimaryCapacity: null,
      proposedPrimaryCapacity: null,
      existingOppositeCapacity: null,
      proposedOppositeCapacity: null,
    })),
    hourlyVolume: capacityDemoHours.map((hour) => ({
      hour,
      existingPrimary: 0,
      existingOpposite: 0,
      proposedPrimary: 0,
      proposedOpposite: 0,
    })),
  };
}

/** Matches Calculation sheet H7 (optimum v/C). */
const OPTIMUM_VC = 0.6;
/** Calculation 16-hour window: rows for 05:00–20:00 inclusive. */
const SIXTEEN_HOUR_START = 5;
const SIXTEEN_HOUR_END = 20;
const SIXTEEN_HOUR_COUNT = SIXTEEN_HOUR_END - SIXTEEN_HOUR_START + 1;

export type CapacityApproachMetrics = {
  maxDc: number | null;
  sixteenHourEfficiency: number | null;
  sixteenHourExcessCapacity: number | null;
  hoursBelowCapacity: number | null;
  hourly: Array<{
    hour: number;
    demand: number | null;
    capacity: number | null;
    dc: number | null;
    /** Calculation sheet R/S column: spare capacity in lane-equivalents. */
    excessCapacityLanes: number | null;
  }>;
};

/**
 * Matches Calculation R/S hourly cells:
 * Signal: if demand < capacity then thruLanes * (capacity - demand) / capacity else 0
 * Other:  if demand < capacity then (capacity - demand) / capacity else 0
 * 16-hour excess capacity (R38/S38) is the sum of hours 05:00–20:00.
 */
export function calculateHourlyExcessCapacityLanes({
  demand,
  capacity,
  thruLanes,
  isSignal,
}: {
  demand: number | null | undefined;
  capacity: number | null | undefined;
  thruLanes: number | null | undefined;
  isSignal: boolean;
}) {
  if (demand == null || capacity == null || capacity <= 0) {
    return null;
  }
  if (demand >= capacity) {
    return 0;
  }
  const spareRatio = (capacity - demand) / capacity;
  if (isSignal) {
    if (thruLanes == null || thruLanes <= 0) {
      return null;
    }
    return spareRatio * thruLanes;
  }
  return spareRatio;
}

function summarizeApproach(
  hourly: CapacityApproachMetrics['hourly'],
): CapacityApproachMetrics {
  const usable = hourly.filter(
    (row) => row.demand != null && row.capacity != null && row.capacity > 0,
  );
  if (!usable.length) {
    return {
      maxDc: null,
      sixteenHourEfficiency: null,
      sixteenHourExcessCapacity: null,
      hoursBelowCapacity: null,
      hourly,
    };
  }

  const dcValues = usable
    .map((row) => row.dc)
    .filter((value): value is number => value != null);
  const sixteenHourRows = hourly.filter(
    (row) => row.hour >= SIXTEEN_HOUR_START && row.hour <= SIXTEEN_HOUR_END,
  );

  // Calculation N40/O40: share of 05:00–20:00 hours where d/C > optimum v/C.
  const sixteenHourEfficiency = sixteenHourRows.some((row) => row.dc != null)
    ? sixteenHourRows.reduce(
        (sum, row) =>
          sum + (row.dc != null && row.dc > OPTIMUM_VC ? 1 : 0),
        0,
      ) / SIXTEEN_HOUR_COUNT
    : null;

  const excessRows = sixteenHourRows.filter(
    (row) => row.excessCapacityLanes != null,
  );
  const sixteenHourExcessCapacity =
    excessRows.length === 0
      ? null
      : excessRows.reduce(
          (sum, row) => sum + (row.excessCapacityLanes ?? 0),
          0,
        );

  return {
    maxDc: dcValues.length ? Math.max(...dcValues) : null,
    sixteenHourEfficiency,
    sixteenHourExcessCapacity,
    hoursBelowCapacity: usable.filter((row) => (row.dc ?? 0) < 1).length,
    hourly,
  };
}

export function buildCapacityDemoOutput(values: CapacityDemoFormValues) {
  const labels = getCorridorDirectionLabels(values.primaryCorridorDirection);
  const existingSat = getSaturationFlowRate(values.existing.controlType);
  const proposedSat = getSaturationFlowRate(values.proposed.controlType);

  function approachHourly(
    side: 'primary' | 'opposite',
    scenario: 'existing' | 'proposed',
  ): CapacityApproachMetrics['hourly'] {
    return capacityDemoHours.map((hour) => {
      const timing = values.signalTiming[hour];
      const volume = values.hourlyVolume[hour];
      const capacityRow = values.hourlyCapacity[hour];
      const turningHour =
        scenario === 'existing'
          ? values.existingVolume[hour]
          : values.proposedVolume[hour];

      const green =
        side === 'primary'
          ? scenario === 'existing'
            ? timing.existingPrimaryGreen
            : timing.proposedPrimaryGreen
          : scenario === 'existing'
            ? timing.existingOppositeGreen
            : timing.proposedOppositeGreen;
      const cycle =
        side === 'primary'
          ? scenario === 'existing'
            ? timing.existingPrimaryCycle
            : timing.proposedPrimaryCycle
          : scenario === 'existing'
            ? timing.existingOppositeCycle
            : timing.proposedOppositeCycle;
      const gc = calculateGcRatio(green, cycle);

      const enteredCapacity =
        side === 'primary'
          ? scenario === 'existing'
            ? capacityRow.existingPrimaryCapacity
            : capacityRow.proposedPrimaryCapacity
          : scenario === 'existing'
            ? capacityRow.existingOppositeCapacity
            : capacityRow.proposedOppositeCapacity;

      const lanes =
        side === 'primary'
          ? values[scenario].thruLanesPrimary
          : values[scenario].thruLanesOpposite;
      const controlType = values[scenario].controlType;
      const isSignal = controlType === 'signal';
      const approachDirection = getApproachDirection(
        values.primaryCorridorDirection,
        side,
      );
      const conflictingVolume = approachDirection
        ? calculateConflictingVolume(turningHour, approachDirection)
        : null;

      const capacity = calculateApproachCapacity({
        controlType,
        saturationFlowRate:
          scenario === 'existing' ? existingSat : proposedSat,
        thruLanes: lanes,
        gcRatio: gc,
        enteredCapacity,
        conflictingVolume,
      });

      const demand =
        side === 'primary'
          ? scenario === 'existing'
            ? volume.existingPrimary
            : volume.proposedPrimary
          : scenario === 'existing'
            ? volume.existingOpposite
            : volume.proposedOpposite;

      const dc =
        demand != null && capacity != null && capacity > 0
          ? demand / capacity
          : null;

      const excessCapacityLanes = calculateHourlyExcessCapacityLanes({
        demand,
        capacity,
        thruLanes: lanes,
        isSignal,
      });

      return { hour, demand, capacity, dc, excessCapacityLanes };
    });
  }

  const gaps = getCapacityDemoOutputGaps(values);

  return {
    labels,
    primary: {
      existing: summarizeApproach(approachHourly('primary', 'existing')),
      proposed: summarizeApproach(approachHourly('primary', 'proposed')),
    },
    opposite: {
      existing: summarizeApproach(approachHourly('opposite', 'existing')),
      proposed: summarizeApproach(approachHourly('opposite', 'proposed')),
    },
    gaps,
    statusComplete: gaps.length === 0,
  };
}

export type CapacityDemoOutputGap = {
  tab: 'Signal Timing' | 'Main Input';
  message: string;
};

/** Concrete missing inputs that keep Output metrics incomplete. */
export function getCapacityDemoOutputGaps(
  values: CapacityDemoFormValues,
): CapacityDemoOutputGap[] {
  const gaps: CapacityDemoOutputGap[] = [];
  const labels = getCorridorDirectionLabels(values.primaryCorridorDirection);

  if (!values.primaryCorridorDirection) {
    gaps.push({
      tab: 'Signal Timing',
      message: 'Select the primary corridor direction.',
    });
  }

  for (const scenario of ['existing', 'proposed'] as const) {
    const config = values[scenario];
    const scenarioLabel = scenario === 'existing' ? 'Existing' : 'Proposed';

    if (!config.controlType) {
      gaps.push({
        tab: 'Main Input',
        message: `${scenarioLabel}: select a control type.`,
      });
      continue;
    }

    if (config.controlType === 'signal') {
      if (config.thruLanesPrimary == null) {
        gaps.push({
          tab: 'Main Input',
          message: `${scenarioLabel}: enter thru lanes for ${labels.primary}.`,
        });
      }
      if (config.thruLanesOpposite == null) {
        gaps.push({
          tab: 'Main Input',
          message: `${scenarioLabel}: enter thru lanes for ${labels.opposite}.`,
        });
      }
    }
  }

  const capacityMissingHours = capacityDemoHours.filter((hour) => {
    const timing = values.signalTiming[hour];
    const capacityRow = values.hourlyCapacity[hour];
    const checks: Array<{
      controlType: (typeof capacityControlTypeValues)[number] | '';
      entered: number | null | undefined;
      green: number | null | undefined;
      cycle: number | null | undefined;
      lanes: number | null | undefined;
      sat: number | null;
      conflictingVolume: number | null;
    }> = [
      {
        controlType: values.existing.controlType,
        entered: capacityRow.existingPrimaryCapacity,
        green: timing.existingPrimaryGreen,
        cycle: timing.existingPrimaryCycle,
        lanes: values.existing.thruLanesPrimary,
        sat: getSaturationFlowRate(values.existing.controlType),
        conflictingVolume: (() => {
          const approach = getApproachDirection(
            values.primaryCorridorDirection,
            'primary',
          );
          return approach
            ? calculateConflictingVolume(values.existingVolume[hour], approach)
            : null;
        })(),
      },
      {
        controlType: values.proposed.controlType,
        entered: capacityRow.proposedPrimaryCapacity,
        green: timing.proposedPrimaryGreen,
        cycle: timing.proposedPrimaryCycle,
        lanes: values.proposed.thruLanesPrimary,
        sat: getSaturationFlowRate(values.proposed.controlType),
        conflictingVolume: (() => {
          const approach = getApproachDirection(
            values.primaryCorridorDirection,
            'primary',
          );
          return approach
            ? calculateConflictingVolume(values.proposedVolume[hour], approach)
            : null;
        })(),
      },
      {
        controlType: values.existing.controlType,
        entered: capacityRow.existingOppositeCapacity,
        green: timing.existingOppositeGreen,
        cycle: timing.existingOppositeCycle,
        lanes: values.existing.thruLanesOpposite,
        sat: getSaturationFlowRate(values.existing.controlType),
        conflictingVolume: (() => {
          const approach = getApproachDirection(
            values.primaryCorridorDirection,
            'opposite',
          );
          return approach
            ? calculateConflictingVolume(values.existingVolume[hour], approach)
            : null;
        })(),
      },
      {
        controlType: values.proposed.controlType,
        entered: capacityRow.proposedOppositeCapacity,
        green: timing.proposedOppositeGreen,
        cycle: timing.proposedOppositeCycle,
        lanes: values.proposed.thruLanesOpposite,
        sat: getSaturationFlowRate(values.proposed.controlType),
        conflictingVolume: (() => {
          const approach = getApproachDirection(
            values.primaryCorridorDirection,
            'opposite',
          );
          return approach
            ? calculateConflictingVolume(values.proposedVolume[hour], approach)
            : null;
        })(),
      },
    ];

    return checks.some((check) => {
      const capacity = calculateApproachCapacity({
        controlType: check.controlType,
        saturationFlowRate: check.sat,
        thruLanes: check.lanes,
        gcRatio: calculateGcRatio(check.green, check.cycle),
        enteredCapacity: check.entered,
        conflictingVolume: check.conflictingVolume,
      });
      return capacity == null;
    });
  }).length;

  if (capacityMissingHours > 0) {
    gaps.push({
      tab: 'Main Input',
      message: `Hourly capacity: ${capacityMissingHours} of 24 hours cannot be resolved (enter capacity, or set Signal + thru lanes + green/cycle, or a roundabout control type + corridor direction + turning volumes).`,
    });
  }

  return gaps;
}
