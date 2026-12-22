import { useStore } from 'jotai';
import { Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { VariantProps } from 'class-variance-authority';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { getFirstIncompleteStepIndex } from '@/getFirstIncompleteStepIndex';
import { hasProjectData, type Project } from '@/project';
import { parseProjectFile } from '@/projectFile';
import { getStoredProject, replaceStoredProject } from '@/projectStore';
import { STEPS } from '@/steps';

export function ImportAnalysisDialog({
  triggerSize,
  triggerClassName,
}: {
  triggerSize?: VariantProps<typeof buttonVariants>['size'];
  triggerClassName?: string;
} = {}) {
  const store = useStore();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [pendingProject, setPendingProject] = useState<Project | null>(null);

  function changeOpen(open: boolean) {
    setIsOpen(open);
    setErrors([]);
    setPendingProject(null);
  }

  function importProject(project: Project) {
    const stepIndex = getFirstIncompleteStepIndex(project);
    replaceStoredProject(store, project, stepIndex, new Date().toISOString());
    changeOpen(false);
    navigate(STEPS[stepIndex].to);
  }

  async function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    const result = parseProjectFile(await file.text());
    if (result.errors) {
      setErrors(result.errors);
    } else if (hasProjectData(getStoredProject(store))) {
      setErrors([]);
      setPendingProject(result.project);
    } else {
      importProject(result.project);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size={triggerSize}
          className={triggerClassName}
        >
          Import analysis
        </Button>
      </DialogTrigger>
      <DialogContent>
        {pendingProject ? (
          <>
            <DialogHeader>
              <DialogTitle>Replace the open project?</DialogTitle>
              <DialogDescription>
                Importing replaces the project you have open, including its undo
                history. Export it first if you want to keep it.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => changeOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => importProject(pendingProject)}
              >
                Replace project
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Import</DialogTitle>
              <DialogDescription>
                Upload a <span className="font-mono">.json</span> file that
                contains a previously saved analysis.
              </DialogDescription>
            </DialogHeader>
            {errors.length > 0 && (
              <div role="alert" className="text-sm text-destructive">
                <p className="font-medium">
                  This file can&apos;t be imported. Nothing was changed.
                </p>
                <ul className="mt-2 max-h-48 list-disc space-y-1 overflow-y-auto pl-5">
                  {errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              aria-label="Analysis file"
              onChange={(event) => void chooseFile(event)}
            />
            <DialogFooter>
              <Button
                type="button"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload />
                Upload .json
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
