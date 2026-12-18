# 0005. Keep Streetmix's editor UI and give keyboard users a separate form

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

The embedded Streetmix editor is mouse-first. Segment options open in a
popup that floats above the segment on hover, and Streetmix's keyboard
shortcuts act on whichever segment the mouse is over. Neither works for
keyboard or screen reader users.

In our editor, which is 480–640 px tall and drawn at `RENDER_SCALE` (0.6),
the popup also covered the segment's resize handles. Streetmix keeps 130 px
at the top of the editor for the street nameplate, which the embedded editor
doesn't render, so the popup was pushed down over the segment. That was a
bug in our embedding, fixed by letting the popup use that space
(`StreetView.css`); it didn't need a redesign.

We tried making the editor itself accessible: a fixed segment panel beside
the street in place of the popup, a selection separate from hover, and
keyboard commands on the selection (branch `feat/segment-inspector`). It
worked, but it changed a large share of the vendored Streetmix code: its
store, segments, buildings, drag and drop, and removal actions. Every later
change to the editor would have to keep that rework in step.

## Decision

- The Streetmix editor keeps its own UI for pointer users: the hover
  popup, its shortcuts and its layout. We fix bugs in it, but don't add
  accessibility features inside it.
- Keyboard and screen reader users get a separate accessible form that
  edits the same cross-section. It is our code, built with our UI
  components, and reads and writes the street through the same data as the
  editor.

## Why this works

- The vendored editor stays close to Streetmix, so its code stays easy to
  follow and to compare with upstream.
- A form is a pattern keyboard and screen reader users already know:
  labeled fields in a list, in tab order, with no hover, drag or canvas.
  It doesn't have to fit inside a 480 px scene.
- Pointer users keep the direct manipulation they're used to.

## Alternatives considered

### Accessible panel inside the editor

A fixed side panel in place of the popup, with selection and keyboard
commands in the editor (the `feat/segment-inspector` branch). Not chosen:
it rewired much of the vendored code, and keyboard users still had to work
through the scene one segment at a time. Its parts (the `ui.selection`
state, the keyboard handler, the field components) remain on that branch
for reuse in the form.

### Fix the popup only

Make the popup fit and stop there. Done for pointer users (see Context),
but it does nothing for keyboard or screen reader users.

## Consequences

- Two ways to edit a cross-section must stay in step: a change to what a
  segment can be (variants, width limits, warnings) shows in both.
- Follow-up: **build the accessible form,** reusing what fits from
  `feat/segment-inspector`.

## Revisit when

- Streetmix's own editor becomes keyboard accessible upstream.
- Keeping the form and the editor in step costs more than the editor
  rework would have.
