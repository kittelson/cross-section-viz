# 0007. Store each alternative's right-of-way as its street width

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

[0006](0006-street-editor-sync.md) stored an alternative's right-of-way as
`baseRightOfWayFt + additionalRightOfWayFt`. The base mirrored the existing
right-of-way and followed it whenever Existing changed. The user edited only
the offset. That model kept every alternative on the site's current
right-of-way, but it asked users to enter a difference instead of the width
itself, and it rewrote alternative widths when Existing changed.

Users now edit an alternative's right-of-way as the width they want, and
compare alternatives that can differ from Existing.

## Decision

- An alternative's `street.width` is its right-of-way. It is copied from the
  existing street when the alternative is created, then changes only when the
  user commits that alternative's Right-of-way field, or on undo and redo of
  street edits that do not include width.
- Changing the existing right-of-way does not change any alternative's
  `street.width`.
- Valid widths are Streetmix's 10–400 ft. A width outside them is a field
  error, not clamped. A valid width is rounded with `normalizeStreetWidth`.
- Right-of-way fields are number inputs. They commit on blur or Enter. Escape
  reverts to the value before editing.
- The form shows the existing right-of-way under the field for reference.

## Why this works

The atom stores the width the user entered. The editor, output, storage and
export already read `street.width`, so they need no conversion. Showing
Existing under the field keeps the comparison without a derived offset.

## Alternatives considered

### Keep the additional offset, and only change the label

The field would still store a difference. Editing "80" would have to mean
80 ft total, while the stored value remained an offset. That leaves the extra
fields and the follow-Existing rewrite.

### Copy the existing width when the alternative is created, then keep following Existing until the user edits the field

Alternatives that the user has not edited would still change when Existing
changes. Two alternatives that started the same way could then diverge only
because one had been touched.

## Consequences

- `baseRightOfWayFt` and `additionalRightOfWayFt` go away.
- An alternative can keep a right-of-way the site no longer has. The form
  shows Existing so that difference stays visible.
- After this shape change, stored data in open tabs may not match. Clear the
  tab's session storage or open a new tab.

## Revisit when

- Users need an alternative to follow Existing until they set a different
  width.
- Users need to apply one right-of-way to several alternatives at once.
