import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

function scrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}

export function BottomNavButtons({
  backTo,
  continueTo,
  continueSubmit = false,
  continueDisabled = false,
  onContinueClick,
  formId,
}: {
  backTo?: string;
  continueTo?: string;
  continueSubmit?: boolean;
  continueDisabled?: boolean;
  onContinueClick?: (event: MouseEvent) => void;
  formId?: string;
}) {
  return (
    <div className="mt-8 flex gap-2">
      {backTo ? (
        <Button asChild variant="outline">
          <Link to={backTo} onClick={scrollToTop}>
            Back
          </Link>
        </Button>
      ) : null}
      {continueTo ? (
        continueDisabled ? (
          <Button type="button" disabled>
            Continue
          </Button>
        ) : (
          <Button asChild>
            <Link
              to={continueTo}
              onClick={(event) => {
                onContinueClick?.(event);
                if (!event.defaultPrevented) {
                  scrollToTop();
                }
              }}
            >
              Continue
            </Link>
          </Button>
        )
      ) : continueSubmit ? (
        <Button
          type="submit"
          form={formId}
          disabled={continueDisabled}
          onClick={scrollToTop}
        >
          Continue
        </Button>
      ) : null}
    </div>
  );
}
