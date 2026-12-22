# AGENTS.md

## Branching

Never develop on `main`. Before you change any code for a new feature or fix:

1. Start from an up-to-date `main`: `git switch main && git pull`.
2. Create a branch: `git switch -c <type>/<short-kebab-name>` (e.g. `feat/embed-streetmix`, `fix/stepper-scroll`).
3. Make it track a remote branch with the same name: `git push -u origin <type>/<short-kebab-name>`.

If you're already on a feature branch for the same work, keep using it.

## Solving problems

Fix the root cause, not the symptom.

- Before proposing a fix, state the root cause in one sentence. If you can't, keep investigating instead of proposing.
- Don't fix things by suppressing, gating, or special-casing (flags, early returns, `try/catch` that swallows, `!important`, `@ts-expect-error`, retries, timeouts) unless the root cause is outside this repo or out of scope. When that happens, say so explicitly and name the real fix.
- When you present options, include at least one that removes the cause. Label each option **root-cause fix** or **workaround**.
- If the right fix is bigger than the task, say so and propose it. Don't quietly ship the smaller patch.

## Naming

Follow [docs/conventions.md](docs/conventions.md) for file, function,
variable and type names: exported constants are UPPER_SNAKE_CASE, and
functions start with a verb (`get…`, `build…`, `convert…`). `npm run lint`
warns on file names, `interface` and constant case. ([0003](docs/decisions/0003-naming-conventions.md))

## Decisions

Architecture decisions and their reasons live in `docs/decisions/` (index and
template in `docs/decisions/README.md`). Read the relevant record before
working against a rule below.

The rules follow current decisions; they are not permanent. If a rule gets in
the way of a better design, say so and propose the change. Don't work around
it silently. When a change is agreed, add a new decision record that
supersedes the old one, and update the rules here.

## Local development

- `npm run dev` prefills required form fields that have no default
  (`src/devPrefill.ts`), so every step can be reached without filling forms.
  It is switched on by `VITE_PREFILL_FORMS=true` in the committed
  `.env.development`. Tests and production builds start empty.
- To see empty forms as users do, set `VITE_PREFILL_FORMS=false` in
  `.env.development.local` (not committed). Don't change the team default in
  `.env.development` for personal preference.
- A new required field with no default gets a value in `DEV_PREFILL` and a
  check in `src/devPrefill.test.ts`.
  ([0001](docs/decisions/0001-prefill-required-fields-in-dev.md))

## Streets

- A cross-section's `street` stores lengths in feet. Convert to and from
  Streetmix's meters only through `convertToStreetmix` / `convertFromStreetmix`
  (`src/streetmixAdapter.ts`).
  ([0002](docs/decisions/0002-store-streets-in-feet.md))
- The atom holds the street; Streetmix's Redux store only displays it. Load
  a street into the editor with change recording off, and read edits, undo and
  redo through `setStreetChangeListener`. Undo history is cleared whenever a
  street loads into the editor. The street's width (the right-of-way) is not
  an undo step: it is applied with change recording off. Segment widths are
  undo steps.
- An alternative's `street.width` is its right-of-way. Changing the existing
  right-of-way does not change alternative widths. Valid widths are
  Streetmix's 10–400 ft.
  ([0007](docs/decisions/0007-store-alternative-right-of-way-as-street-width.md))
- Vendored Streetmix carries one app change: `setStreetChangeListener` in
  `streets/data_model.ts`, called from `recordStreetChanges` and from
  `finishUndoOrRedo` in `streets/undo_stack.ts`. Keep it when updating
  Streetmix.
  ([0006](docs/decisions/0006-street-editor-sync.md))

## Street editor

- The Streetmix editor keeps its own UI (hover popup, shortcuts, layout).
  Fix bugs in it, but don't add accessibility features inside it: keyboard
  and screen reader users get a separate form that edits the same cross
  section.
  ([0005](docs/decisions/0005-keep-streetmix-ui-separate-accessible-form.md))

## Project state

- Atoms hold committed field values: a field writes to its atom on blur, Enter
  or change, only if it is valid on its own. Continue checks that the page is
  complete. There is no page-level save.
- `PROJECT_SCHEMA` is the saved project, for session storage and import/export.
  It allows an unfinished project.
- Atoms are stored in `sessionStorage` with `atomWithStorage`
  (`getOnInit: true`). There is no project file version until the first
  deploy.
  ([0006](docs/decisions/0006-street-editor-sync.md))
