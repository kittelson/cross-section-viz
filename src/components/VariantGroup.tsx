import { useId } from 'react';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import { cn } from 'cn';
import VARIANT_ICONS from '@/streetmix/client/src/segments/variant_icons.yaml';
import { Icon, type IconNames } from '@/streetmix/client/src/ui/Icon';

type VariantIconDefinition = {
  id: string;
  iconSet?: 'tabler';
  title: string;
  color?: string;
};

const variantIconSets = VARIANT_ICONS as Record<
  string,
  Record<string, VariantIconDefinition>
>;

function formatSetName(set: string): string {
  const words = set.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function VariantIcon({ icon }: { icon: VariantIconDefinition }) {
  if (icon.iconSet === 'tabler') {
    return <Icon name={icon.id as IconNames} size="24" stroke="1.5" />;
  }
  return (
    <svg
      aria-hidden="true"
      className="size-6"
      style={icon.color ? { fill: icon.color } : undefined}
    >
      <use href={`#icon-${icon.id}`} />
    </svg>
  );
}

type VariantGroupProps = {
  set: string;
  value: string;
  onValueChange: (value: string) => void;
};

/** One variant choice (direction, lane type, …) as a labeled radio group. */
export function VariantGroup({ set, value, onValueChange }: VariantGroupProps) {
  const labelId = useId();
  const options = Object.entries(variantIconSets[set] ?? {});
  if (options.length === 0) return null;

  return (
    <div className="grid gap-1.5">
      <span id={labelId} className="text-xs font-medium text-muted-foreground">
        {formatSetName(set)}
      </span>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        value={value}
        onValueChange={onValueChange}
        className="grid grid-cols-3 gap-1.5"
      >
        {options.map(([option, icon]) => (
          <RadioGroupPrimitive.Item
            key={option}
            value={option}
            className={cn(
              'flex min-h-14 flex-col items-center justify-center gap-1 rounded-md border border-input px-1 py-1.5 text-center text-[11px] leading-tight outline-none',
              'hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
              'data-[state=checked]:border-primary data-[state=checked]:bg-primary/10 data-[state=checked]:font-medium',
            )}
          >
            <VariantIcon icon={icon} />
            {icon.title}
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
    </div>
  );
}
