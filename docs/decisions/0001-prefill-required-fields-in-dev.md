# 0001. Prefill required form fields in dev

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Reaching a later step (alternatives, output) means filling every earlier
form by hand on each reload, because app state lives in memory. That slows
down manual development, and it costs coding agents many browser actions per
check. Some required fields have no default: the project-details selects
(land use contexts, road function), the yes/no questions, posted
speed, average daily traffic, the downstream intersection, the
cross-section location, and the minimum-safe-dimension idea.

## Decision

- `src/devPrefill.ts` holds values for required fields that have no default.
- `src/atoms.ts` merges them into the atoms' initial values when
  `isDevPrefillEnabled()` is true: `MODE === 'development'` (`npm run dev`)
  and `VITE_PREFILL_FORMS === 'true'`.
- The team default, `VITE_PREFILL_FORMS=true`, lives in the committed
  `.env.development` (`.gitignore` excepts it from the `.env.*` rule).
- Developers who want empty forms set `VITE_PREFILL_FORMS=false` in
  `.env.development.local`, which is not committed and overrides it.
- `src/devPrefill.test.ts` checks the values pass the real form schemas.

## Why this works

- One switch serves humans and agents alike: both run `npm run dev`, and a
  fresh clone gets the committed default with no setup.
- The setting is visible where developers look for dev configuration, rather
  than implied by code, and the `.local` file keeps personal overrides out of
  the repo.
- Atoms are the single source every form reads its initial values from, so
  one injection point covers every step, and forms need no dev-only code.
- Tests run in `MODE === 'test'` and builds in `production`, so neither sees
  prefilled values; test assertions about empty forms keep their meaning.
- The schema test makes prefill fail in CI when a form's validation changes,
  instead of silently leaving a step blocked.

## Alternatives considered

### Prefill whenever `import.meta.env.DEV` is true

Rejected. Vitest also sets `DEV`, so tests would run against prefilled state.

### Default in code (on unless the flag is `'false'`), no env file

Rejected. It works without files, but the default is hidden in code; a
committed `.env.development` makes it visible and gives one place for future
team dev settings.

### Off unless each developer sets the flag locally

Rejected. Agents and new developers would not know to set it, which defeats
the purpose.

### A "fill with sample data" dev button or URL parameter

Rejected for now. It needs UI or routing code for a dev-only concern and an
extra step every reload. Reconsider if developers need several sample
scenarios.

### Prefill optional text fields too (community, roadway name, …)

Rejected. They do not block any step; leaving them empty keeps the dev
experience close to what users see.

## Consequences

- A new required field with no default should get a dev value in
  `devPrefill` and a check in `devPrefill.test.ts`.
- To check empty-form behaviour in the browser, turn prefill off.

## Revisit when

- State is persisted across reloads (prefill may then only be needed for new
  analyses).
- Developers need several named sample scenarios.
