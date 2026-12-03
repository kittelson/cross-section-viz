import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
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

export function CapacityDemoPage() {
  const form = useForm<CapacityDemoFormValues>({
    resolver: zodResolver(
      capacityDemoSchema,
    ) as Resolver<CapacityDemoFormValues>,
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: createDefaultCapacityDemoValues(),
  });

  const { errors, isSubmitted, isValid } = form.formState;
  const formErrorSummary = useMemo(
    () => summarizeCapacityDemoFormErrors(errors),
    [errors],
  );

  function onSubmit(_values: CapacityDemoFormValues) {
    // Demo page: validation feedback is the primary outcome.
  }

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="text-2xl font-semibold tracking-tight">Capacity Demo</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        24-Hour Capacity Framework worksheets rebuilt with app styles. Optional
        fields are marked; calculated values are shown as text instead of
        inputs. Output metrics come from Main Input hourly volume/capacity (not
        the turning-movement grids).
      </p>

      <form
        className="mt-6"
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <Tabs defaultValue="existing-volume" className="gap-4">
          <TabsList variant="line" className="h-auto flex-wrap">
            <TabsTrigger value="existing-volume">Existing Volume</TabsTrigger>
            <TabsTrigger value="proposed-volume">Proposed Volume</TabsTrigger>
            <TabsTrigger value="signal-timing">Signal Timing</TabsTrigger>
            <TabsTrigger value="main-input">Main Input</TabsTrigger>
            <TabsTrigger value="output">Output</TabsTrigger>
          </TabsList>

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

        <div className="mt-6 space-y-3 border-t pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit">Validate inputs</Button>
            {isSubmitted ? (
              <p
                className={cn(
                  'text-sm',
                  isValid ? 'text-emerald-700' : 'text-destructive',
                )}
                role="status"
              >
                {isValid
                  ? 'Required inputs look complete.'
                  : `${formErrorSummary.total} validation issue${formErrorSummary.total === 1 ? '' : 's'} found.`}
              </p>
            ) : null}
          </div>
          {isSubmitted && formErrorSummary.total > 0 ? (
            <ul
              className="list-disc space-y-1 pl-5 text-sm text-destructive"
              role="alert"
            >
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
          ) : null}
        </div>
      </form>
    </div>
  );
}
