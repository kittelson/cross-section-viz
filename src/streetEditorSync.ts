import type { Street } from '@/schema/street';

export type StreetUpdateKind = 'echo' | 'width' | 'reload';

// Compares the whole street (width, segments, edges) coming into the editor
// with the street the editor holds: the last one loaded into or saved from it.
export function getStreetUpdateKind(
  incoming: Street,
  editorStreet: Street,
): StreetUpdateKind {
  // Identical: the editor's own edit coming back, so there's nothing to load.
  if (JSON.stringify(incoming) === JSON.stringify(editorStreet)) return 'echo';
  // Identical once the editor's width is put back: only the street's width
  // changed. Any segment or edge difference makes it a reload.
  const withEditorWidth = { ...incoming, width: editorStreet.width };
  return JSON.stringify(withEditorWidth) === JSON.stringify(editorStreet)
    ? 'width'
    : 'reload';
}
