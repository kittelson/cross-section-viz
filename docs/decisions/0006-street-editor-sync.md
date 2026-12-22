# 0006. Keep cross-sections in jotai, sync the street editor to them, and store the project in session storage

- **Status:** Accepted (alternative right-of-way superseded by [0007](0007-store-alternative-right-of-way-as-street-width.md))
- **Date:** 2026-12-15

## Context

The app keeps its state in jotai atoms (`src/atoms.ts`). The vendored
Streetmix editor keeps its street in its own global Redux store. Nothing
connects the two:

- `StreetEditor` takes no street. Every editor shows the same Redux street,
  loaded from Streetmix's default template, and edits never reach an atom.
  `convertToStreetmix` / `convertFromStreetmix` ([0002](0002-store-streets-in-feet.md))
  exist, but nothing calls them.
- Only one editor can be mounted at a time, because the store and editor root
  are global. Output shows PNG placeholders instead of streets.
- Streetmix's undo history is one global list of changes, so after switching
  cross-sections, undo applies one cross-section's change to another.
- Undo and redo restore the street with change recording switched off
  (`finishUndoOrRedo`), so Streetmix's `stmx:save_street` event does not fire
  for them.
- Pages write to atoms differently: Existing writes the right-of-way on every
  keystroke, valid or not; Project Details writes only on a valid submit;
  alternatives write every keystroke. A refresh loses everything, and there is
  no import or export.
- Alternatives can't change their right-of-way, and the existing right-of-way
  has no upper limit, though Streetmix supports custom widths of 10–400 ft.

## Decision

### Street editor

- The atom holds the street. Redux only displays it while an editor is open:
  `<StreetEditor id street onChange />`.
- Loading a street into the editor dispatches `convertToStreetmix(street)` with
  change recording off (`setIgnoreStreetChanges(true)`, then `setLastStreet()`),
  so a load is never an edit or an undo step. It runs after Streetmix's own
  initialization, so the default template never replaces it.
- Edits come back through a typed `setStreetChangeListener(callback)` added to
  the vendored `streets/data_model.ts`. Both `recordStreetChanges` and
  `finishUndoOrRedo` call it, so edits, undo and redo all reach the atom.
  `onChange` receives `convertFromStreetmix(street)`, including the width.
- Undo history is cleared with `resetUndoStack` every time a street is loaded
  into the editor (on mount and when `id` changes), so undo only reaches the
  cross-section on screen. History lasts while that cross-section stays open.
- The street's width (the right-of-way) is not in undo history; segment
  widths are. A change to the street's width from outside is applied with
  change recording off, followed by `setLastStreet`, and does not clear undo.
  Any other outside change to the street is a load. A street equal to the last
  one loaded or saved from the editor is ignored.
- Output and other read-only views draw streets with a `<StreetImage street />`
  component built on Streetmix's `getStreetImage`, which draws any street to a
  canvas without the store. `StreetEditor` loses its `readOnly` prop.

### Right-of-way and width

- The existing cross-section's `street.width` is the right-of-way, as in
  [0002](0002-store-streets-in-feet.md).
- An alternative stores `baseRightOfWayFt`, `additionalRightOfWayFt` and
  `street.width`:
  - `baseRightOfWayFt` mirrors the existing right-of-way. It is copied when
    the alternative is created and updated whenever the existing right-of-way
    is committed.
  - `additionalRightOfWayFt` is the user's offset: positive, negative, 0 or
    empty (empty means 0). It changes only when the user commits the field, or
    on undo and redo.
  - `street.width` is always `baseRightOfWayFt + additionalRightOfWayFt`. Every
    write sets it from the other two.
- A valid width is 10–400 ft, Streetmix's custom street width limits, converted
  from its constants. A width outside them is a field error, not clamped. A
  valid width is rounded with `normalizeStreetWidth`.
- Segments wider than the street are a warning, not an error. Streetmix
  already shows the overflow.
- Width fields read their text with Streetmix's `processWidthInput` (the
  Additional field handles the sign itself, because `processWidthInput` drops
  minus signs) and commit on blur or Enter. Escape reverts to the value before
  editing. Nothing is applied while typing. A committed width reaches the
  editor through `updateStreetWidthAction`, without an undo step. To undo a
  width change, edit the field again (Escape reverts before commit).

### Project state

- Each part of the project stays in its own atom. Atoms hold values only
  ([0003](0003-naming-conventions.md), `docs/conventions.md`).
- Atoms hold committed field values. Each field commits on blur, Enter or
  change (selects, checkboxes) and is written if it is valid on its own. Empty
  required selects are allowed. There is no page-level save: Continue checks
  that the page is complete, using the page's schema, and moves on.
- `PROJECT_SCHEMA` describes the saved project:
  `{ projectDetails, existing, minSafeDimension, alternatives, capacityScenarios }`.
  It checks the shape and each field's own rules and allows an unfinished
  project. The active alternative, furthest step and undo history are not in it.
- The project file has no version yet.

### Session storage

- Every atom is an `atomWithStorage` from `jotai/utils`, using `sessionStorage`
  and `getOnInit: true` so forms read stored values on their first render.
- This includes the furthest step and the active alternative. Undo history is
  not stored.
- Stored values are not checked when read.
- The furthest step goes up only when Continue succeeds. A URL past the
  furthest step redirects to it.
- Closing or refreshing the tab with any project data shows the browser's
  `beforeunload` prompt.

### Import and export

- Export downloads the project as `.json`, named after the roadway
  (`main-street-cross-section.json`, or `cross-section-analysis.json` without a
  roadway name). Unfinished projects can be exported.
- Import is offered only on Home. It replaces the open project; if it has
  data, the user confirms first. Import opens the first alternative, sets the
  furthest step to the first incomplete page and goes there. A page is
  incomplete when its Continue would fail; Edit Cross-Section also needs at
  least one alternative.
- An import that fails `JSON.parse` or `PROJECT_SCHEMA` changes nothing and
  lists every invalid field with its path and message.

## Why this works

- One owner per value: the atom owns the street, the host owns the width, and
  Redux is a view. Output, capacity, storage and export all read atoms, which
  are always current.
- Using Streetmix's own change point, ignore flag, width parser, limits,
  rounding, undo actions and image renderer keeps the editor's behavior and
  the host's in agreement, with one small vendored change.
- Committing only valid field values removes the cause of lost edits and of
  `null` widths in atoms, so leaving a page needs no save step.
- Clearing undo history whenever a street loads into the editor makes undo
  apply only to the cross-section on screen.

## Alternatives considered

### Redux owns the street while an editor is open

Load on mount and write back on unmount or submit. The atom is stale while
editing, a missed unmount loses edits, and the right-of-way field and the
editor would fight over the width.

### Listen for `stmx:save_street`, or subscribe to the Redux street slice

The event does not fire for undo and redo. A store subscription would avoid
changing vendored code, but repeats Streetmix's change detection. The typed
listener sits at the point Streetmix already uses for undo and saving.

### Put the additional right-of-way in Streetmix's undo snapshots

Needs a second vendored change (`trimStreetData`), and width history isn't
needed: the field commits a width, and editing it again undoes it.

### Copy the width when an alternative is created and never follow Existing

Considered and dropped: alternatives would keep a right-of-way the site no
longer has, and the Additional field would need a separate base and an
"apply" action to catch up.

### Write drafts to atoms, or save atoms only on a valid page submit

Drafts put invalid values into storage, export and every reader of an atom.
Saving on submit loses edits whenever the user leaves a page another way.

### Keep undo history for each cross-section `id`

Save Streetmix's history under the outgoing `id` and restore the incoming one
with `replaceUndoStack`. Kept in memory, history survives tab switches; in
session storage, it also survives a refresh, but is written on every edit,
holds up to 100 steps per cross-section, and has to be deleted with its cross
section and cleared on import. Clearing is enough for now, and either can be
added later without changing the rest.

### Store the whole project under one storage key

One format shared with export and one validation step, but the team chose
`atomWithStorage` per atom for less code.

### Version the project file now

Not needed while nothing is deployed. See Revisit when.

### Merge an imported project into the open one, or import what is valid

Merging raises which project details and existing street win, and ids can
clash. Importing part of a file silently mixes projects.

## Consequences

- One vendored Streetmix change: `setStreetChangeListener` in
  `streets/data_model.ts`, with its call in `streets/undo_stack.ts`. Note it
  when updating Streetmix from upstream.
- The `width == null` check in `addFirstAlternative` goes away once fields
  commit only valid values.
- After a shape change during development, stored data in open tabs may not
  match. Clear the tab's session storage or open a new tab.
- A refresh shows the leave prompt even though nothing is lost
  ([bugs](../bugs.md)).
- The leave prompt and `sessionStorage` mean a project lives in one tab until
  it is exported.
- Follow-up pull requests, in order: committed field values and
  `PROJECT_SCHEMA`, editor wiring, right-of-way fields, session storage (with
  the route guard and leave prompt), import and export, and `StreetImage` on
  Output.

## Revisit when

- Before the first deploy: add a project `schemaVersion` and migration steps,
  and check stored values when read.
- Users need to compare alternatives built on different rights-of-way, or
  need an alternative to keep a right-of-way the site no longer has.
- Users expect undo to reach back across a switch between cross-sections or a
  refresh.
- Segments can be edited outside the editor while it is open (for example the
  accessible form from [0005](0005-keep-streetmix-ui-separate-accessible-form.md)).
- Streetmix is updated from upstream and its undo or change recording code
  changes.
