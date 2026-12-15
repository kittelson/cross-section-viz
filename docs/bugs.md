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
