import { useAtomValue } from 'jotai';
import { ALTERNATIVES_ATOM } from '@/atoms';
import { UnderConstruction } from '@/components/UnderConstruction';
import finalAlternative1 from '@/images/streetmixPlaceholders/finalAlternative1.png';
import finalExisting from '@/images/streetmixPlaceholders/finalExisting.png';

export function ComparisonTab() {
  const alternatives = useAtomValue(ALTERNATIVES_ATOM);

  return (
    <div className="grid grid-cols-1 gap-8 sm:gap-6 xl:grid-cols-2">
      <figure className="min-w-0">
        <figcaption className="text-center text-base font-medium">
          Existing
        </figcaption>
        <UnderConstruction>
          <img
            src={finalExisting}
            alt="Existing cross section"
            className="mt-3 w-full"
          />
        </UnderConstruction>
      </figure>
      {alternatives.map((alternative) => (
        <figure key={alternative.id} className="min-w-0">
          <figcaption className="text-center text-base font-medium">
            {alternative.alternativeName}
          </figcaption>
          <img
            src={finalAlternative1}
            alt={`${alternative.alternativeName} cross section`}
            className="mt-3 w-full"
          />
        </figure>
      ))}
    </div>
  );
}
