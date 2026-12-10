# 0003. Follow written naming conventions, checked by lint where possible

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Naming rules lived only in the code. Most of it agrees (PascalCase component
files, camelCase modules, `…Schema`, `…Atom`, units as suffixes), but a few
names drift: PascalCase constants, and functions that don't
start with a verb. Agents and new developers had nothing to check against.

## Decision

- `docs/conventions.md` holds the rules for files, functions, variables,
  types, app state, abbreviations and domain words.
- Files: components PascalCase; `components/ui` kebab-case, as the shadcn CLI
  generates it; every other module camelCase.
- Every exported `const` is UPPER_SNAKE_CASE, including zod schemas and
  jotai atoms. Unexported `const`s, at module level or inside a function,
  stay camelCase.
- A function that does something starts with a verb (`get…`, `build…`,
  `create…`, `convert…`, `is…`, `format…`, `save…`). React components,
  hooks and `on…` props are exempt.
- Types use `type`, not `interface`, except in `.d.ts` files that extend a
  library's global types.
- `npm run lint` warns on file names (`unicorn/filename-case`), on
  `interface` (`typescript/consistent-type-definitions`), and on
  exported constants that aren't UPPER_SNAKE_CASE (custom plugin,
  `scripts/lint/namingPlugin.js`). Verb-first function names are checked in
  review.
- Lint ignores `src/components/ui/**`, like vendored Streetmix: those files
  are what the shadcn CLI generates, and local fixes would be overwritten by
  the next `shadcn add`. Their remaining warnings belong upstream.
- Existing names were renamed to match when this was adopted.

## Why this works

UPPER_SNAKE marks at a glance, at every call site, that a name is a shared
constant from another module. Tying the rule to `export` needs no judgment
about what counts as a constant, so a lint rule can check it. Constants used
in one file stay camelCase, since the reader can see their definition. Verb-first names say what a
function does at the call site. Renaming everything at adoption means the
guide and the code agree from the start.

## Alternatives considered

### kebab-case for all non-component files

Common in other projects and safe on case-insensitive file systems, but it
would rename about 20 files and break the match between a module and its
main export.

### camelCase constants

What most of the code did before, and the usual style for zod schemas and
jotai atoms, but it gives no signal that a name is a shared constant.

### UPPER_SNAKE for every module-level constant

One rule for every top-level `const`, but it renames file-private helpers
whose definition is already in view.

### UPPER_SNAKE only for fixed values

Keeps schemas and atoms in their usual camelCase, but every constant then
needs a judgment call about whether it counts as "fixed", which no lint rule
can make.

### Allow `to…` / `from…` for conversions

Shorter, and common in other code, but an exception to the verb rule;
`convert…` keeps the rule without exceptions.

### Fix drift when touched

Less churn now, but with these rules most constants would break the guide
for a long time.

### Lint rules as errors

Would block merges on existing drift until it is renamed.

## Consequences

- Turning on the `unicorn` plugin also turns on its default correctness
  rules.
- About 70 exported constants and four functions were renamed. Open branches rename
  their new names before they merge.
- `react/only-export-components` treats any capitalized export in a `.tsx`
  file as a component, so exported UPPER_SNAKE constants belong in `.ts`
  modules, not next to components.
- zod schemas and jotai atoms read differently from library docs
  (`PROJECT_DETAILS_SCHEMA`, not `projectDetailsSchema`).
- A new kind of name gets a row in `docs/conventions.md` before it spreads.

## Revisit when

- The drift is gone: switch the lint rules to errors.
- oxlint gains an identifier naming rule that can check the rest.
