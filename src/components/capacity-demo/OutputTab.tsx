import { useMemo } from 'react';
import { useFormState, useWatch, type Control } from 'react-hook-form';
import {
  buildCapacityDemoOutput,
  formatCapacityDemoHour,
  type CapacityDemoFormValues,
} from '@/capacityDemo';
import { CalculatedValue } from '@/components/capacity-demo/formControls';
import { summarizeCapacityDemoFormErrors } from '@/components/capacity-demo/formErrors';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

function formatMetric(value: number | null, digits = 2) {
  if (value == null || Number.isNaN(value)) {
    return '—';
  }
  return value.toFixed(digits);
}

function formatPercent(value: number | null, digits = 1) {
  if (value == null || Number.isNaN(value)) {
    return '—';
  }
  return `${(value * 100).toFixed(digits)}%`;
}

export function OutputTab({
  control,
}: {
  control: Control<CapacityDemoFormValues>;
}) {
  const values = useWatch({ control }) as CapacityDemoFormValues;
  const { errors, isSubmitted } = useFormState({ control });
  const output = useMemo(() => buildCapacityDemoOutput(values), [values]);
  const formErrorSummary = useMemo(
    () => summarizeCapacityDemoFormErrors(errors),
    [errors],
  );

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-medium">
              Results: {values.intersection || 'Intersection'}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Metrics use Main Input hourly volume and capacity. Capacity comes
              from an entered value, Signal auto-calc (sat flow × thru lanes ×
              g/C), or roundabout RAB Calc formulas from turning volumes.
            </p>
          </div>
          <div className="text-sm">
            <span className="text-muted-foreground">Status: </span>
            <span
              className={cn(
                'font-medium',
                output.statusComplete ? 'text-emerald-700' : 'text-destructive',
              )}
            >
              {output.statusComplete ? 'Complete' : 'Incomplete'}
            </span>
          </div>
        </div>

        {!output.statusComplete ? (
          <div
            className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm"
            role="status"
          >
            <p className="font-medium text-destructive">
              Missing inputs for full results
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-destructive">
              {output.gaps.map((gap) => (
                <li key={`${gap.tab}-${gap.message}`}>
                  <span className="font-medium">{gap.tab}:</span> {gap.message}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {isSubmitted && formErrorSummary.total > 0 ? (
          <div
            className="rounded-md border border-amber-300/60 bg-amber-50 px-3 py-2 text-sm text-amber-950"
            role="alert"
          >
            <p className="font-medium">
              Form validation ({formErrorSummary.total} issue
              {formErrorSummary.total === 1 ? '' : 's'})
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {formErrorSummary.items.map((item) => (
                <li key={`${item.tab}-${item.field}-${item.message}`}>
                  <span className="font-medium">
                    {item.tab} → {item.field}:
                  </span>{' '}
                  {item.message}
                </li>
              ))}
              {formErrorSummary.total > formErrorSummary.items.length ? (
                <li>
                  +{formErrorSummary.total - formErrorSummary.items.length} more
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="space-y-3 rounded-lg border bg-card p-4">
        <h3 className="text-base font-medium">1. Key metrics</h3>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Metrics</TableHead>
              <TableHead className="text-center">
                {output.labels.primary} existing
              </TableHead>
              <TableHead className="text-center">
                {output.labels.primary} proposed
              </TableHead>
              <TableHead className="text-center">
                {output.labels.opposite} existing
              </TableHead>
              <TableHead className="text-center">
                {output.labels.opposite} proposed
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="hover:bg-transparent">
              <TableCell className="whitespace-normal">
                Maximum peak hour volume-to-capacity (d/C) ratio
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(output.primary.existing.maxDc)}
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(output.primary.proposed.maxDc)}
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(output.opposite.existing.maxDc)}
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(output.opposite.proposed.maxDc)}
              </TableCell>
            </TableRow>
            <TableRow className="hover:bg-transparent">
              <TableCell className="whitespace-normal">
                16-hour efficiency
              </TableCell>
              <TableCell className="text-center">
                {formatPercent(output.primary.existing.sixteenHourEfficiency)}
              </TableCell>
              <TableCell className="text-center">
                {formatPercent(output.primary.proposed.sixteenHourEfficiency)}
              </TableCell>
              <TableCell className="text-center">
                {formatPercent(output.opposite.existing.sixteenHourEfficiency)}
              </TableCell>
              <TableCell className="text-center">
                {formatPercent(output.opposite.proposed.sixteenHourEfficiency)}
              </TableCell>
            </TableRow>
            <TableRow className="hover:bg-transparent">
              <TableCell className="whitespace-normal">
                16-hour excess capacity
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(
                  output.primary.existing.sixteenHourExcessCapacity,
                  2,
                )}
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(
                  output.primary.proposed.sixteenHourExcessCapacity,
                  2,
                )}
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(
                  output.opposite.existing.sixteenHourExcessCapacity,
                  2,
                )}
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(
                  output.opposite.proposed.sixteenHourExcessCapacity,
                  2,
                )}
              </TableCell>
            </TableRow>
            <TableRow className="hover:bg-transparent">
              <TableCell className="whitespace-normal">
                Total hours below capacity
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(output.primary.existing.hoursBelowCapacity, 0)}
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(output.primary.proposed.hoursBelowCapacity, 0)}
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(output.opposite.existing.hoursBelowCapacity, 0)}
              </TableCell>
              <TableCell className="text-center">
                {formatMetric(output.opposite.proposed.hoursBelowCapacity, 0)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </section>

      <section className="space-y-4 rounded-lg border bg-card p-4">
        <h3 className="text-base font-medium">2. Hourly demand vs capacity</h3>
        <div className="grid gap-4 xl:grid-cols-2">
          {(
            [
              ['primary', 'existing', output.primary.existing],
              ['primary', 'proposed', output.primary.proposed],
              ['opposite', 'existing', output.opposite.existing],
              ['opposite', 'proposed', output.opposite.proposed],
            ] as const
          ).map(([side, scenario, metrics]) => (
            <div
              key={`${side}-${scenario}`}
              className="overflow-x-auto rounded-md border"
            >
              <div className="border-b bg-muted/40 px-3 py-2 text-sm font-medium">
                {side === 'primary'
                  ? output.labels.primary
                  : output.labels.opposite}{' '}
                — {scenario}
              </div>
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b bg-muted/20">
                    <th className="px-2 py-1.5 text-left font-medium">Hour</th>
                    <th className="px-2 py-1.5 text-right font-medium">
                      Demand
                    </th>
                    <th className="px-2 py-1.5 text-right font-medium">
                      Capacity
                    </th>
                    <th className="px-2 py-1.5 text-right font-medium">d/C</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.hourly.map((row) => (
                    <tr key={row.hour} className="border-b last:border-b-0">
                      <td className="px-2 py-1 tabular-nums">
                        {formatCapacityDemoHour(row.hour)}
                      </td>
                      <td className="px-2 py-1 text-right">
                        <CalculatedValue
                          value={row.demand}
                          className="justify-end"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <CalculatedValue
                          value={row.capacity}
                          className="justify-end"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <CalculatedValue
                          value={
                            row.dc == null ? null : Number(row.dc.toFixed(2))
                          }
                          className="justify-end"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
