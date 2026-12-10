## Decision at 2c10409b82adf2b2e34fa94afe30d5a9cd41589a: READY

This decision covers issue #19's Definition of Done and scope only. No finding is CRITICAL, HIGH or MODERATE, and no repair is required. The owner still has to act before merging:

- Take the pull request out of draft.
- Make the choice that issue #19 section 3 leaves open: vendor the schema from unreleased Wesley `713a6cd0` now, or wait for a Wesley release that carries `schemaDirectives` (F-3).

This case does not approve the pull request.

Valid only for the recorded artifacts, environment, and examined scope. Reassess affected claims when these change.

## Definition of Done

**A regression test fails before the fix and passes after it: holds.**

- At the test-only commit `9f67064`, both new tests fail with `data must NOT have additional properties`. Holmes, Moriarty and the checker each ran this in their own worktrees.
- At the head, `bun test` passes 105 tests and fails 0.
- Two deliberate faults were each caught by the new tests:
  - a schema without `schemaDirectives`;
  - a `schemaDirectives` that accepts any value.

**The parity check passes with the `defect` entry removed: holds.**

- At Wesley `713a6cd0` the check exits 0 and prints `47 fixtures, 94 cases: 62 matched, 22 not lowered, 10 accepted, 0 known defects, 0 unexpected.`
- Two control runs exit 1 with 10 unexpected cases:
  - the head code with the base branch's expectations;
  - the head with the old schema put back.

**Scope: holds.**

- `typescript/schemas/ir.schema.json` is byte-identical to Wesley's `schemas/ir.schema.json` at `713a6cd0`. It differs from the `v0.4.0-alpha.2` schema only by `schemaDirectives`.
- Running `bun run generate:ir` leaves `ir.ts` unchanged, and `bun run typecheck` is clean.
- Schema-level directives do not change any output in any mode tried, so they are given no meaning.
- The README and CHANGELOG counts match the parity output.
- GitHub reports the `rust`, `typescript` and `parity` jobs passing at this head. This case did not re-run the Rust job.

## Findings

None of these needs a repair before merging.

| ID | Severity | Status | Disposition | Finding |
| --- | --- | --- | --- | --- |
| F-1 | LOW | CONFIRMED | FOLLOW_UP | `CHANGELOG.md` line 20, in the Unreleased "Added" section, still says the program validates "Wesley 0.4.0-alpha.2 IR". The README's matching sentence was updated. The line is true but incomplete, and the "Fixed" entry at line 40 gives the new schema. |
| F-2 | INFORMATIONAL | CONFIRMED | FOLLOW_UP | `generate-ir.ts` lines 11-16 always types `schemaDirectives` as `DirectiveMap`. If a later schema changes that property, the generated type would no longer follow it, and the drift check would not notice. |
| F-3 | INFORMATIONAL | CONFIRMED | ACCEPTED | The vendored schema comes from an unreleased Wesley revision. Issue #19 section 3 leaves this choice to the owner, and the README, CHANGELOG and pull request body all disclose it. |
| F-4 | INFORMATIONAL | CONFIRMED | ACCEPTED | A new `accepted` parity entry, for `core-ext.graphql` in `le-binary` mode (`Timestamp`, flyingrobots/wesley#1034), replaces the defect entry. The control run shows it is needed: the old refusal had hidden this case. It is disclosed. |
| F-5 | LOW | CONFIRMED | FOLLOW_UP | The README says the vendored schema is at "the revision the parity check pins". Only prose ties the schema to that pin (`expectations.json` line 4); no check makes them agree. |
| F-6 | INFORMATIONAL | WITHDRAWN | ACCEPTED | Watson asked whether README line 5 ("carries directive metadata") conflicts with line 24. It does not: only operation directives are carried, into operation metadata with `--operations`, and line 5 is not part of this change (errata E-1 and E-3). |

## Batched follow-ups

These are proposed and unvalidated. None is required.

- **R-1 (F-1):** on `CHANGELOG.md` line 20, change "validates Wesley 0.4.0-alpha.2 IR" to "validates Wesley IR".
- **R-2a (F-5):** add steps to the README for re-vendoring the schema when the parity pin moves. Alternatively, **R-2b:** have the parity job compare `typescript/schemas/ir.schema.json` byte for byte with `wesley/schemas/ir.schema.json` at the pin.
- **R-3 (F-2):** make `generate-ir.ts` fail unless `schemaDirectives` still refers to `#/definitions/DirectiveMap`.
- **R-4 (F-6, optional):** on README line 24, write "validates schema-level directives and leaves them out of its output".

## Coverage limits

- Only Wesley `713a6cd0` was exercised: its 47 fixtures, plus one hand-written schema.
- The Rust job is known only from GitHub's report.
- Linux CI and the browser bundle were not reproduced.
- Mutants were run in hand-made worktrees rather than with `run_mutant.py`. Their patches and outputs are on the evidence branch.

## Papers

Every paper is on the evidence branch [`baker-street/pr-26`](https://github.com/flyingrobots/wesley-typescript/tree/baker-street/pr-26/round-1):

- [Holmes](https://github.com/flyingrobots/wesley-typescript/blob/baker-street/pr-26/round-1/holmes.md)
- [Watson, first reading](https://github.com/flyingrobots/wesley-typescript/blob/baker-street/pr-26/round-1/watson-first.md)
- [Moriarty](https://github.com/flyingrobots/wesley-typescript/blob/baker-street/pr-26/round-1/moriarty.md)
- [Watson, repairs](https://github.com/flyingrobots/wesley-typescript/blob/baker-street/pr-26/round-1/watson-repairs.md)
- [Decision check](https://github.com/flyingrobots/wesley-typescript/blob/baker-street/pr-26/round-1/checker.md), by a fresh agent, which recommended issuing as drafted
- [Case file](https://github.com/flyingrobots/wesley-typescript/blob/baker-street/pr-26/round-1/case.md)

**Withheld:** `.parley-vous` tool receipts from probe directories.
