import type {
  FieldPath,
  FieldPathValue,
  FieldValues,
  UseFormReturn,
} from 'react-hook-form';

// Validates one field and calls save with its value only if it is valid.
// An invalid field shows its error and nothing is saved.
export async function commitField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
>(
  form: UseFormReturn<TValues>,
  name: TName,
  save: (value: FieldPathValue<TValues, TName>) => void,
) {
  if (await form.trigger(name)) {
    save(form.getValues(name));
  }
}

// Returns a copy of target with the value at a dotted path replaced.
export function setValueAtPath<T extends object>(
  target: T,
  path: string,
  value: unknown,
): T {
  const [key, ...rest] = path.split('.');
  const current = (target as Record<string, unknown>)[key];
  return {
    ...target,
    [key]:
      rest.length === 0
        ? value
        : setValueAtPath(current as object, rest.join('.'), value),
  };
}
