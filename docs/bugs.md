# Bugs

Known bugs we chose not to fix yet. Each entry says what happens, why, and
what would fix it. Remove an entry when it's fixed.

## Leave warning shows on every refresh

**Status:** accepted for now (2026-12-15). Applies once the leave warning
from the street editor sync work is built.

**What happens:** closing or refreshing the tab shows the browser's "Leave
site? Changes you made may not be saved." prompt whenever the project has any
data. On a refresh nothing is lost, because the project is in
`sessionStorage`, so the prompt is misleading. In `npm run dev` it shows on
every full reload, because the prefilled forms count as project data.

**Why:** the warning is a `beforeunload` listener, and the browser fires
`beforeunload` for a refresh and a close alike. A page can't tell them apart
or change the prompt text.

**Fix:** warn only when the project changed since the last export. Keep a
snapshot of the project at the last export in `sessionStorage` and add the
listener only while the current project differs from it. The refresh prompt
then shows only when there is unexported work, which is when it's true.

## Street scroll buttons jump to the end of the street

**Status:** not investigated yet (2026-12-16).

**What happens:** in the street editor, clicking the ‹ or › scroll button on
a wide street scrolls all the way to that end, instead of a step at a time
as in Streetmix.

**Why:** not known yet. The vendored code is unchanged from Streetmix:
`scrollStreet` in `src/streetmix/client/src/app/StreetView.tsx` scrolls by
half the visible width, and only Shift (or Shift + arrow key) scrolls to the
end. Something about the embedded editor makes a plain click reach the end.

**Fix:** find why the embedded editor doesn't step by half its visible
width, and fix that so the buttons and arrow keys step like Streetmix's.

## Output images get very small next to a very wide cross section

**Status:** accepted for now (2026-12-16).

**What happens:** on Output → Comparison, every cross section image is drawn
at one scale set by the widest street. With a very wide street (up to 400 ft)
in the set, the others shrink to a small part of their column. At the `xl`
breakpoint two images share a row, so each column is only half the width.

**Why:** a shared scale is what makes widths comparable, and the space for
the widest street is one grid column.

**Fix:** put each cross section in its own full-width row, so the widest
street fills the content width and the others keep more of their size.
