import { useAtomValue } from 'jotai';
import { ALTERNATIVES_ATOM, EXISTING_CROSS_SECTION_ATOM } from '@/atoms';
import { StreetImage } from '@/components/StreetImage';

export function ComparisonTab() {
  const existing = useAtomValue(EXISTING_CROSS_SECTION_ATOM);
  const alternatives = useAtomValue(ALTERNATIVES_ATOM);
  const widestFt = Math.max(
    existing.street.width,
    ...alternatives.map((alternative) => alternative.street.width),
  );

  return (
    <div className="grid grid-cols-1 gap-8 sm:gap-6 xl:grid-cols-2">
      <figure className="min-w-0">
        <figcaption className="text-center text-base font-medium">
          Existing
        </figcaption>
        <StreetImage
          street={existing.street}
          label="Existing cross-section"
          scaleToWidthFt={widestFt}
          className="mt-3 w-full"
        />
      </figure>
      {alternatives.map((alternative) => (
        <figure key={alternative.id} className="min-w-0">
          <figcaption className="text-center text-base font-medium">
            {alternative.alternativeName}
          </figcaption>
          <StreetImage
            street={alternative.street}
            label={`${alternative.alternativeName} cross-section`}
            scaleToWidthFt={widestFt}
            className="mt-3 w-full"
          />
        </figure>
      ))}
    </div>
  );
}
