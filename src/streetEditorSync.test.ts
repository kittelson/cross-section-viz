import { createDefaultStreet } from '@/defaultStreet';
import { getStreetUpdateKind } from '@/streetEditorSync';

describe('getStreetUpdateKind', () => {
  it('treats an equal street as an echo', () => {
    const street = createDefaultStreet();
    expect(getStreetUpdateKind(structuredClone(street), street)).toBe('echo');
  });

  it('treats a changed width alone as width', () => {
    const street = createDefaultStreet();
    const incoming = { ...structuredClone(street), width: street.width + 5 };
    expect(getStreetUpdateKind(incoming, street)).toBe('width');
  });

  it('treats any other change as reload', () => {
    const street = createDefaultStreet();
    const incoming = structuredClone(street);
    incoming.segments[0].width += 1;
    expect(getStreetUpdateKind(incoming, street)).toBe('reload');
  });

  it('treats a width change with other changes as reload', () => {
    const street = createDefaultStreet();
    const incoming = structuredClone(street);
    incoming.width += 5;
    incoming.segments.pop();
    expect(getStreetUpdateKind(incoming, street)).toBe('reload');
  });
});
