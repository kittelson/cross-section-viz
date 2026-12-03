import type { FieldErrors, FieldValues } from 'react-hook-form';
import { formatCapacityDemoHour } from '@/capacityDemo';

export type CapacityDemoFormErrorSummary = {
  path: string;
  tab:
    | 'Existing Volume'
    | 'Proposed Volume'
    | 'Signal Timing'
    | 'Main Input'
    | 'Form';
  field: string;
  message: string;
};

const MAX_ERRORS = 12;

function isErrorMessage(value: unknown): value is { message?: string } {
  return (
    typeof value === 'object' &&
    value != null &&
    'message' in value &&
    typeof (value as { message?: unknown }).message === 'string'
  );
}

function tabForPath(path: string): CapacityDemoFormErrorSummary['tab'] {
  if (path.startsWith('existingVolume')) return 'Existing Volume';
  if (path.startsWith('proposedVolume')) return 'Proposed Volume';
  if (
    path.startsWith('signalTiming') ||
    path === 'primaryCorridorDirection'
  ) {
    return 'Signal Timing';
  }
  if (
    path.startsWith('existing') ||
    path.startsWith('proposed') ||
    path.startsWith('hourlyCapacity') ||
    path.startsWith('hourlyVolume') ||
    path === 'intersection' ||
    path === 'analysisYear'
  ) {
    return 'Main Input';
  }
  return 'Form';
}

function titleCase(value: string) {
  return value
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

function labelForPath(path: string): string {
  const parts = path.split('.');

  if (
    (parts[0] === 'existingVolume' || parts[0] === 'proposedVolume') &&
    parts.length >= 4
  ) {
    const hour = Number(parts[1]);
    return `${Number.isFinite(hour) ? formatCapacityDemoHour(hour) : parts[1]} ${titleCase(parts[2] ?? '')} ${titleCase(parts[3] ?? '')}`;
  }

  if (parts[0] === 'signalTiming' && parts.length >= 3) {
    const hour = Number(parts[1]);
    return `${Number.isFinite(hour) ? formatCapacityDemoHour(hour) : parts[1]} ${titleCase(parts[2] ?? '')}`;
  }

  if (
    (parts[0] === 'hourlyCapacity' || parts[0] === 'hourlyVolume') &&
    parts.length >= 3
  ) {
    const hour = Number(parts[1]);
    return `${Number.isFinite(hour) ? formatCapacityDemoHour(hour) : parts[1]} ${titleCase(parts[2] ?? '')}`;
  }

  if (parts[0] === 'existing' || parts[0] === 'proposed') {
    return `${titleCase(parts[0])} ${titleCase(parts[1] ?? '')}`.trim();
  }

  return titleCase(path);
}

function walkErrors(
  node: unknown,
  path: string,
  out: CapacityDemoFormErrorSummary[],
) {
  if (node == null) {
    return;
  }

  if (Array.isArray(node)) {
    node.forEach((child, index) => {
      walkErrors(child, path ? `${path}.${index}` : String(index), out);
    });
    return;
  }

  if (typeof node !== 'object') {
    return;
  }

  const record = node as Record<string, unknown>;

  if (isErrorMessage(record) && record.message) {
    out.push({
      path: path || 'form',
      tab: tabForPath(path),
      field: labelForPath(path || 'form'),
      message: record.message,
    });
    return;
  }

  for (const [key, child] of Object.entries(record)) {
    if (key === 'ref' || key === 'type' || key === 'types') {
      continue;
    }
    walkErrors(child, path ? `${path}.${key}` : key, out);
  }
}

export function summarizeCapacityDemoFormErrors<T extends FieldValues>(
  errors: FieldErrors<T>,
  options?: {
    /** Only include errors under these form path roots (e.g. `signalTiming`). */
    roots?: readonly string[];
  },
): {
  items: CapacityDemoFormErrorSummary[];
  total: number;
} {
  const all: CapacityDemoFormErrorSummary[] = [];
  walkErrors(errors, '', all);

  const filtered = options?.roots?.length
    ? all.filter((item) =>
        options.roots!.some(
          (root) => item.path === root || item.path.startsWith(`${root}.`),
        ),
      )
    : all;

  return {
    items: filtered.slice(0, MAX_ERRORS),
    total: filtered.length,
  };
}
