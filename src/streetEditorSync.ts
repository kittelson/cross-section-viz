import type { Street } from '@/schema/street';

export type StreetUpdateKind = 'echo' | 'width' | 'reload';

// Compares an incoming street with the last one loaded into or saved from
// the editor.
export function getStreetUpdateKind(
  incoming: Street,
  synced: Street,
): StreetUpdateKind {
  if (JSON.stringify(incoming) === JSON.stringify(synced)) return 'echo';
  const withSyncedWidth = { ...incoming, width: synced.width };
  return JSON.stringify(withSyncedWidth) === JSON.stringify(synced)
    ? 'width'
    : 'reload';
}
