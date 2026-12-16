# Naming conventions

How to name files, functions, variables and types in this repo
([0003](decisions/0003-naming-conventions.md)).

`npm run lint` warns on file names, `interface`, and exported constants
that aren't UPPER_SNAKE_CASE (`scripts/lint/namingPlugin.js`). Everything
else here is checked in review.

Lint ignores two folders of code this repo doesn't write:

- Vendored Streetmix (`src/streetmix/**`) keeps Streetmix's own style
  (snake_case files, no semicolons). App code added inside it follows that
  style too.
- shadcn/ui primitives (`src/components/ui/**`) keep what the shadcn CLI
  generates, so a later `shadcn add` doesn't undo local edits.

## Files and folders

| What                | Rule                                                          | Example                                                |
| ------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| React component     | PascalCase, named after its component                         | `components/BottomNavButtons.tsx` → `BottomNavButtons` |
| Route page          | PascalCase, `…Page`, in `pages/`                              | `pages/ProjectDetailsPage.tsx`                         |
| shadcn/ui primitive | kebab-case, in `components/ui/` (as the shadcn CLI generates) | `components/ui/number-field.tsx`                       |
| Any other module    | camelCase, named after its main export or topic               | `devPrefill.ts`, `projectDetails.ts`, `lib/links.ts`   |
| Test                | `<file>.test.ts(x)`, next to the file                         | `devPrefill.test.ts`                                   |
| Folder              | lowercase, one word where possible                            | `components/output`, `lib`, `schema`                   |

A component file exports one component. Put shared constants and helpers in
a camelCase `.ts` module, so fast refresh keeps working. Lint treats an
exported UPPER_SNAKE constant in a `.tsx` file as a component, so a constant
that needs an icon stores the icon component (`GOAL_ICONS = { safety:
AlertTriangle }`), not JSX, and the caller renders it.

## Functions

A function that does something starts with a verb that says what it does.

| Verb                             | Use for                                  | Example                                        |
| -------------------------------- | ---------------------------------------- | ---------------------------------------------- |
| `get…`                           | Retrieving or working out a value        | `getCapacityResults`, `getNextAlternativeName` |
| `build…`                         | Assembling a value from parts            | `buildCapacityScenarios`                       |
| `create…`                        | Making a new record with fresh ids       | `createAlternativeConfig`                      |
| `convert…`                       | Turning one shape into another           | `convertToStreetmix`                           |
| `is…`, `has…`, `can…`, `should…` | Returning a boolean                      | `isDevPrefillEnabled`, `isPositiveImpactGrade` |
| `format…`                        | Turning a value into display text        | `formatFeet`                                   |
| `save…`, `add…`, `delete…`, …    | Changing state (event handlers included) | `saveProjectDetails`, `addAlternative`         |

Exempt from the verb rule:

| What               | Rule       | Example             |
| ------------------ | ---------- | ------------------- |
| React component    | PascalCase | `SuggestedEditCard` |
| Hook               | `use…`     | `useAtomValue`      |
| Event handler prop | `on…`      | `onChange`          |

## Variables and constants

Case depends only on whether the value is exported:

| What             | Case             | Example                                           |
| ---------------- | ---------------- | ------------------------------------------------- |
| Exported `const` | UPPER_SNAKE_CASE | `DEFAULT_PROJECT_DETAILS`, `MASSDOT_URL`, `PATHS` |
| Anything else    | camelCase        | `defaultCenter` (unexported), `activeAlternative` |

Exported constants include zod schemas and jotai atoms.

The words in a name follow these patterns, in either case:

| What                 | Pattern                          | camelCase                 | UPPER_SNAKE_CASE             |
| -------------------- | -------------------------------- | ------------------------- | ---------------------------- |
| Boolean              | `is…`, `has…`, `can…`, `should…` | `hasParallelBikeFacility` | —                            |
| Quantity with a unit | unit as a suffix: `Ft`, `Mph`    | `rightOfWayFt`            | `MIN_DIMENSION_WIDTH_FT`     |
| Collection           | plural                           | `alternatives`            | `STEPS`                      |
| Lookup by key        | `…By<Key>`                       | `previousById`            | `CAPACITY_RESULTS_BY_ID`     |
| Default value        | `default…`                       | `defaultCenter`           | `DEFAULT_CAPACITY_SCENARIOS` |

## Types and schemas

| What                 | Rule                                                                                       | Example                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Type                 | PascalCase, declared with `type` (not `interface`)                                         | `type CapacityResults = { … }`                                                           |
| zod schema           | `…Schema` / `…_SCHEMA` when exported; type inferred from it                                | `PROJECT_DETAILS_SCHEMA`; `type ProjectDetails = z.infer<typeof PROJECT_DETAILS_SCHEMA>` |
| Form state           | `…FormValues`                                                                              | `ProjectDetailsFormValues`                                                               |
| Component props      | `…Props`                                                                                   | `StreetEditorProps`                                                                      |
| Fixed list of values | `…Values` / `…_VALUES` (the values), `…Options` / `…_OPTIONS` (value + label for a select) | `LAND_USE_CONTEXT_VALUES`, `LAND_USE_CONTEXT_OPTIONS`                                    |

`.d.ts` files may use `interface` where they extend a library's global type
(for example Vite's `ImportMetaEnv` in `src/env.d.ts`).

## App state

| What       | Rule                             | Example             |
| ---------- | -------------------------------- | ------------------- |
| jotai atom | `…Atom` / `…_ATOM` when exported | `ALTERNATIVES_ATOM` |

An atom holds a value: `atom(initialValue)`. Don't give an atom a read or
write function (`atom((get) => …)`, `atom(null, (get, set) => …)`). Work out
values in a plain `get…` function, and change atoms in an event handler
named for what it does (`addAlternative`, `saveProjectDetails`).

`atomWithStorage` is allowed: it still holds a value. Every atom in
`src/atoms.ts` uses it with `sessionStorage` under the `crossSectionViz.`
key prefix.

## Abbreviations

- Write acronyms as words: `aadt`, `MASSDOT_URL`, `massdotUrl` (not `massDOTURL`).
- Spell out anything a new reader wouldn't know. Domain abbreviations from the
  spreadsheet and guidebook are fine: `aadt`, `twltl`, `row` only where the
  spreadsheet uses it.

## Domain words

Use one word for one thing:

| Word          | Means                                                              |
| ------------- | ------------------------------------------------------------------ |
| cross section | The road layout being analyzed: existing or an alternative.        |
| existing      | The cross section as it is today.                                  |
| alternative   | A proposed cross section.                                          |
| street        | The Streetmix drawing of a cross section (width, segments, edges). |
| segment       | One slice of a street, from left to right.                         |
| right-of-way  | The full width available, edge to edge.                            |
