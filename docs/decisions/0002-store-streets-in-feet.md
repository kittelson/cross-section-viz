# 0002. Store cross-section streets in feet, converted when loaded into or saved from Streetmix

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Each cross section (the existing one and every alternative) is drawn in the
vendored Streetmix editor. Streetmix stores its street in meters, whatever
units it displays, and its saved street carries server, account and display
fields the app never reads. The rest of the app works in feet. Two drafts,
`src/schema/index.ts` and `src/alternativeConfig.ts`, described cross sections
differently and neither matched Streetmix.

## Decision

- An `ExistingCrossSection` or `AlternativeCrossSection` holds the user's
  form inputs and a `street`: `{ schemaVersion: 35, width, segments, boundary }`
  (`src/schema/street.ts`).
- Street lengths (street width, segment width and elevation, slope values,
  boundary elevation) are stored in feet. `src/streetmixAdapter.ts` converts
  to and from Streetmix's meters with Streetmix's own converters (1/8 ft and
  3-decimal meter rounding).
- Streetmix's server, account, computed and display fields are not stored.
  `convertToStreetmix` sets only `units` (imperial), because Streetmix's store
  starts in metric; other fields keep the store's values.
- The existing street's width is the roadway right-of-way; there is no
  separate right-of-way field.
- Segment `type` and `variantString` are plain strings until the predefined
  segment types are decided.

## Why this works

Every other length in the app is in feet, so analysis code reads a street
without converting. Using Streetmix's converters gives the same feet values
the editor shows in imperial mode, so a round trip does not drift.

## Alternatives considered

### Store meters, as Streetmix does

No conversion on load or save, but every reader of a street converts, and the
data model mixes units.

### Store Streetmix's saved street as-is

Lossless, but the schema carries fields the app never uses and ties the app's
data to Streetmix's server format.

## Consequences

- Loading into or saving from the editor must go through `convertToStreetmix` /
  `convertFromStreetmix`. Wiring the editor to do so is follow-up work.
- The default street (`src/defaultStreet.ts`) is a feet copy of Streetmix's
  default template, kept by hand.
- When the predefined segment types are decided, `SEGMENT_SCHEMA.type` becomes
  an enum.

## Revisit when

- The app needs Streetmix data it currently drops (for example location or
  display settings).
- The vendored Streetmix is upgraded past schema version 35.
