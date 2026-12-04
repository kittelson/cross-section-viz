import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  useForm,
  type FieldPath,
  type Resolver,
} from 'react-hook-form';
import {
  capacityDemoSchema,
  createDefaultCapacityDemoValues,
  type CapacityDemoFormValues,
} from '@/capacityDemo';
import { ExistingVolumeTab } from '@/components/capacity-demo/ExistingVolumeTab';
import { summarizeCapacityDemoFormErrors } from '@/components/capacity-demo/formErrors';
import { MainInputTab } from '@/components/capacity-demo/MainInputTab';
import { OutputTab } from '@/components/capacity-demo/OutputTab';
import { ProposedVolumeTab } from '@/components/capacity-demo/ProposedVolumeTab';
import { SignalTimingTab } from '@/components/capacity-demo/SignalTimingTab';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

const capacityDemoSteps = [
  {
    id: 'existing-volume',
    label: 'Existing Volume',
    fields: ['existingVolume'] as const satisfies ReadonlyArray<
      FieldPath<CapacityDemoFormValues>
    >,
  },
  {
    id: 'proposed-volume',
    label: 'Proposed Volume',
    fields: ['proposedVolume'] as const satisfies ReadonlyArray<
      FieldPath<CapacityDemoFormValues>
    >,
  },
  {
    id: 'signal-timing',
    label: 'Signal Timing',
    fields: [
      'primaryCorridorDirection',
      'signalTiming',
    ] as const satisfies ReadonlyArray<FieldPath<CapacityDemoFormValues>>,
  },
  {
    id: 'main-input',
    label: 'Main Input',
    fields: [
      'intersection',
      'analysisYear',
      'existing',
      'proposed',
      'hourlyCapacity',
      'hourlyVolume',
    ] as const satisfies ReadonlyArray<FieldPath<CapacityDemoFormValues>>,
  },
  {
    id: 'output',
    label: 'Output',
    fields: [] as const satisfies ReadonlyArray<
      FieldPath<CapacityDemoFormValues>
    >,
  },
] as const;

type CapacityDemoStepId = (typeof capacityDemoSteps)[number]['id'];

function StepValidationAlert({
  total,
  items,
}: {
  total: number;
  items: Array<{ field: string; message: string; tab: string }>;
}) {
  if (total <= 0) {
    return null;
  }

  return (
    <div
      className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm"
      role="alert"
    >
      <p className="flex items-center gap-2 font-medium text-destructive">
        <CircleAlert className="size-4 shrink-0" aria-hidden />
        Fix {total} issue{total === 1 ? '' : 's'} on this step before
        continuing.
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-destructive">
        {items.map((item) => (
          <li key={`${item.tab}-${item.field}-${item.message}`}>
            <span className="font-medium">{item.field}:</span> {item.message}
          </li>
        ))}
        {total > items.length ? <li>+{total - items.length} more</li> : null}
      </ul>
    </div>
  );
}

export function CapacityDemoPage() {
  const [stepId, setStepId] = useState<CapacityDemoStepId>('existing-volume');
  const [stepValidationAttempted, setStepValidationAttempted] = useState(false);
  const [furthestStepIndex, setFurthestStepIndex] = useState(0);
  const [validatedSteps, setValidatedSteps] = useState(
    () => new Set<CapacityDemoStepId>(),
  );

  const form = useForm<CapacityDemoFormValues>({
    resolver: zodResolver(
      capacityDemoSchema,
    ) as Resolver<CapacityDemoFormValues>,
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: createDefaultCapacityDemoValues(),
  });

  const stepIndex = capacityDemoSteps.findIndex((step) => step.id === stepId);
  const currentStep = capacityDemoSteps[stepIndex] ?? capacityDemoSteps[0];
  const isFirstStep = stepIndex <= 0;
  const isLastStep = stepIndex >= capacityDemoSteps.length - 1;

  const { errors } = form.formState;

  const stepErrorCounts = useMemo(() => {
    const counts = {} as Record<CapacityDemoStepId, number>;
    for (const step of capacityDemoSteps) {
      counts[step.id] = summarizeCapacityDemoFormErrors(errors, {
        roots: step.fields,
      }).total;
    }
    return counts;
  }, [errors]);

  const stepErrorSummary = useMemo(
    () =>
      summarizeCapacityDemoFormErrors(errors, {
        roots: currentStep.fields,
      }),
    [errors, currentStep],
  );

  const showCurrentStepErrors =
    stepValidationAttempted && stepErrorSummary.total > 0;

  function goToStep(
    nextId: CapacityDemoStepId,
    { unlock = false }: { unlock?: boolean } = {},
  ) {
    const nextIndex = capacityDemoSteps.findIndex((step) => step.id === nextId);
    if (nextIndex < 0) {
      return;
    }
    if (!unlock && nextIndex > furthestStepIndex) {
      return;
    }
    if (unlock) {
      setFurthestStepIndex((previous) => Math.max(previous, nextIndex));
    }
    setStepValidationAttempted(validatedSteps.has(nextId));
    setStepId(nextId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleContinue() {
    if (isLastStep) {
      return;
    }

    const fields = [...currentStep.fields];
    const valid =
      fields.length === 0
        ? true
        : await form.trigger(fields, { shouldFocus: true });

    setValidatedSteps((previous) => {
      const next = new Set(previous);
      if (valid) {
        next.delete(currentStep.id);
      } else {
        next.add(currentStep.id);
      }
      return next;
    });

    if (!valid) {
      setStepValidationAttempted(true);
      return;
    }

    const nextStep = capacityDemoSteps[stepIndex + 1];
    if (nextStep) {
      goToStep(nextStep.id, { unlock: true });
    }
  }

  function handleBack() {
    if (isFirstStep) {
      return;
    }
    const previousStep = capacityDemoSteps[stepIndex - 1];
    if (previousStep) {
      goToStep(previousStep.id);
    }
  }

  return (
    <div className="mx-auto max-w-7xl pb-24">
      <h1 className="text-2xl font-semibold tracking-tight">Capacity Demo</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        24-Hour Capacity Framework worksheets rebuilt with app styles. Optional
        fields are marked; calculated values are shown as text instead of
        inputs. Output metrics come from Main Input hourly volume/capacity (not
        the turning-movement grids).
      </p>

      <form
        className="mt-6"
        onSubmit={(event) => {
          event.preventDefault();
        }}
        noValidate
      >
        <Tabs
          value={stepId}
          onValueChange={(value) => {
            goToStep(value as CapacityDemoStepId);
          }}
          className="gap-4"
        >
          <TabsList variant="line" className="h-auto flex-wrap">
            {capacityDemoSteps.map((step, index) => {
              const hasError =
                validatedSteps.has(step.id) && stepErrorCounts[step.id] > 0;
              const isLocked = index > furthestStepIndex;

              return (
                <TabsTrigger
                  key={step.id}
                  value={step.id}
                  disabled={isLocked}
                  className={cn(
                    'gap-2 px-2.5 py-1.5',
                    hasError && 'text-destructive data-active:text-destructive',
                  )}
                  aria-invalid={hasError || undefined}
                >
                  <span
                    className={cn(
                      'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                      hasError
                        ? 'bg-destructive text-white'
                        : stepId === step.id
                          ? 'bg-foreground text-background'
                          : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {hasError ? (
                      <CircleAlert className="size-3.5" aria-hidden />
                    ) : (
                      index + 1
                    )}
                  </span>
                  {step.label}
                  {hasError ? (
                    <span className="sr-only"> (has validation errors)</span>
                  ) : null}
                  {isLocked ? (
                    <span className="sr-only"> (locked until visited)</span>
                  ) : null}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {showCurrentStepErrors ? (
            <StepValidationAlert
              total={stepErrorSummary.total}
              items={stepErrorSummary.items}
            />
          ) : null}

          <TabsContent value="existing-volume" className="mt-2">
            <ExistingVolumeTab
              control={form.control}
              setValue={form.setValue}
            />
          </TabsContent>
          <TabsContent value="proposed-volume" className="mt-2">
            <ProposedVolumeTab
              control={form.control}
              setValue={form.setValue}
            />
          </TabsContent>
          <TabsContent value="signal-timing" className="mt-2">
            <SignalTimingTab control={form.control} />
          </TabsContent>
          <TabsContent value="main-input" className="mt-2">
            <MainInputTab control={form.control} setValue={form.setValue} />
          </TabsContent>
          <TabsContent value="output" className="mt-2">
            <OutputTab control={form.control} />
          </TabsContent>
        </Tabs>

        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80 md:left-64">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-3">
            <Button
              type="button"
              variant="outline"
              disabled={isFirstStep}
              onClick={handleBack}
            >
              Back
            </Button>
            <div className="flex flex-wrap items-center gap-3">
              {showCurrentStepErrors ? (
                <p className="text-sm text-destructive" role="status">
                  Fix {stepErrorSummary.total} issue
                  {stepErrorSummary.total === 1 ? '' : 's'} above to continue.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Step {stepIndex + 1} of {capacityDemoSteps.length}
                </p>
              )}
              {!isLastStep ? (
                <Button type="button" onClick={() => void handleContinue()}>
                  Continue
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
