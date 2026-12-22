# Architecture decision records

Each file records one decision: what was decided, why it was accepted, and
why the alternatives were not. They are written for both human developers and
coding agents.

Decisions are not permanent. They reflect what was known when they were made.
If a decision no longer fits the project, change it: write a new record that
supersedes the old one (see [Changing a decision](#changing-a-decision)).

## Index

| #                                                              | Decision                                       | Status   |
| -------------------------------------------------------------- | ---------------------------------------------- | -------- |
| [0001](0001-prefill-required-fields-in-dev.md)                 | Prefill required form fields in dev            | Accepted |
| [0002](0002-store-streets-in-feet.md)                          | Store cross-section streets in feet            | Accepted |
| [0003](0003-naming-conventions.md)                             | Follow written naming conventions              | Accepted |
| [0005](0005-keep-streetmix-ui-separate-accessible-form.md)     | Keep Streetmix's UI; separate accessible form  | Accepted |
| [0006](0006-street-editor-sync.md)                             | Sync the street editor to jotai                | Accepted |
| [0007](0007-store-alternative-right-of-way-as-street-width.md) | Store alternative right-of-way as street width | Accepted |

Numbers are assigned in order when a record is written, and an open pull
request may hold numbers that are not on `main` yet.

## Format

Copy this template to `NNNN-short-kebab-title.md`, using the next number.

```markdown
# NNNN. Title in the imperative

- **Status:** Proposed | Accepted | Superseded by [NNNN](NNNN-….md)
- **Date:** YYYY-MM-DD

## Context

The problem, the forces at play, and facts that constrain the choice.

## Decision

What we do, stated as rules.

## Why this works

Why the decision was accepted and how it holds up against the forces above.

## Alternatives considered

### Alternative name

What it is, and why it was not chosen.

## Consequences

What becomes easier, what becomes harder, and what follow-up work it creates.

## Revisit when

Conditions that should trigger reconsidering this decision.
```

## Changing a decision

1. Add a new record that states the new decision and why the old one no
   longer fits.
2. Set the old record's status to `Superseded by [NNNN](…)`. Leave the rest of
   it as it was, so the history of reasoning stays readable.
3. Update the index above and any rules in `AGENTS.md` that cite the old
   record.
