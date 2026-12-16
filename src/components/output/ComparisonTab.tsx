import { useAtomValue } from 'jotai';
import { ALTERNATIVES_ATOM, EXISTING_CROSS_SECTION_ATOM } from '@/atoms';
import { StreetImage } from '@/components/StreetImage';

export function ComparisonTab() {
  const existing = useAtomValue(EXISTING_CROSS_SECTION_ATOM);
  const alternatives = useAtomValue(ALTERNATIVES_ATOM);

  return (
    <div className="grid grid-cols-1 gap-8 sm:gap-6 xl:grid-cols-2">
      <figure className="min-w-0">
        <figcaption className="text-center text-base font-medium">
          Existing
        </figcaption>
        {existing.street.width !== null && (
          <StreetImage
            street={{ ...existing.street, width: existing.street.width }}
            label="Existing cross section"
            className="mt-3 w-full"
          />
        )}
      </figure>
      {alternatives.map((alternative) => (
        <figure key={alternative.id} className="min-w-0">
          <figcaption className="text-center text-base font-medium">
            {alternative.alternativeName}
          </figcaption>
          <StreetImage
            street={alternative.street}
            label={`${alternative.alternativeName} cross section`}
            className="mt-3 w-full"
          />
        </figure>
      ))}
    </div>
  );
}
