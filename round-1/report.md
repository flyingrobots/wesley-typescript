## What was examined

Head `97043b040d3ec6a6228c0238c5fe9fdb56129d86` against base `08d5c9b9d84d860a94dc2da15ef0a4817f6ca59b`, focused tier, round 1. Holmes (verification), Watson (reader) and Moriarty (falsification) each ran in a fresh context; Watson's recall continued Watson's context; the decision check ran in a fresh context. The question was whether the change is ready to merge, and in particular whether the parity check can report a match or a passing run when the modules differ or nothing was compared, whether the README and CHANGELOG hold against real runs, and whether the CI job tests what it says.

## What holds

- Every count in the README, CHANGELOG and pull request body reproduces. Two independent real runs at Wesley `713a6cd0` gave 47 fixtures, 94 cases, 75 in parity, 9 accepted, 10 known defects, 0 unexpected, exit 0. `bun test` passes (81) and `bun run typecheck` passes.
- An independent token diff of all 53 matched pairs found only the token classes README Table 1 lists. No output at the pin contains `?.` or a backtick, none of the 125 emitted files has a syntax diagnostic, and no non-banner comment sits after the first statement of a matched module, so F-1 to F-3 below are not triggered today.
- The `parity` job on this head checked out Wesley at the pinned revision, ran the command and printed the same summary (run 48484862123). The command exits 2 on a wrong revision, a missing binary and a non-repository, and 1 with a binary that runs nothing, also through `bun run`.
- Emitter mutants turn the real run red (exit 1 with 31 and 22 unexpected cases). Comparison mutants turn the unit tests red (21 and 3 failures).
- The tests were written first: at `be0e164` the parity tests exit 1 with 0 pass, 59 fail.

## Findings that require a repair

| ID | Severity | Where | Finding | Evidence |
| --- | --- | --- | --- | --- |
| F-1 | MODERATE | `typescript/parity/syntax.ts:41-47` | `v?.["id"]` compares equal to `v.id`. The bracket-access rule drops the `?.` token; one throws on `undefined`, the other does not. `README.md:96` says every other token must be identical. | Two separate probes call the head's `compareModules` and get a match; the transpiled modules behave differently. |
| F-4 | MODERATE | `typescript/parity/run.ts:38-39`, `judge.ts:142-158`, `judge.ts:168-172`, `cli.ts:119`, `cli.ts:156` | A passing run neither bounds nor shows how many pairs were compared. Two empty modules match. A fixture that should match is named nowhere, so its absence is not noticed. The summary counts the 22 not-lowered cases inside "75 in parity"; 53 pairs are compared. | With 22 fixtures removed from the index of a clone whose `HEAD` is the pin, the real command exits 0 with `25 fixtures, 50 cases: 31 in parity` and 9 compared pairs. In-memory ports that return empty text give `ok: true`. |
| F-7 | MODERATE | `typescript/parity/cli.ts:107-201`, `typescript/test/parity.test.ts:279-327` | No test runs the command past argument handling, so the exit status and the revision check are unguarded, and real output is not validated against the schemas. | Mutant `cli-exit-ignores-summary` passes all 81 tests and exits 0 with 72 unexpected cases. Mutant `revision-check-removed` passes all 81 tests. |
| F-2 | LOW | `typescript/parity/syntax.ts:114-117` | Parse diagnostics are never read, so a module with stray top-level tokens or a conflict marker matches one that compiles. | Three probe pairs with 0 against 1, 2 and 3 syntax errors return a match. |
| F-3 | LOW | `typescript/parity/syntax.ts:83-92`, `118-129` | Comments after a template literal with a substitution, or after a regex with a backtick, are not compared; and a `//` comment moved to another declaration matches. | Probe pairs return a match; the control with a plain string reports a difference. |
| F-6 | LOW | `README.md:98`, `README.md:100-105` | The README says an unlowered schema is in parity. The code requires the fixture to be listed in `notLowered`, which the README never names; an unlisted one is `unexpected`. The README also implies any intentional difference can be recorded; only a refusal by this target can. | `judge.ts:135-138`; a run with a binary that lowers nothing prints `unexpected … not-lowered … expected match`. |
| F-9 | LOW | `README.md:83`, `README.md:94` | The README says the check "ignores only the spellings in Table 1". The code ignores more: a bare `//` line anywhere, any text in a banner, quoted names and bracket access in every module, the separator after every member. `README.md:94` places the bare `//` before each codec section; in all 36 built-in codec modules at the pin it is line 3 of the header comment. | Probe pairs return a match; the checker counted the header line in the real outputs. None of these changes meaning. |
| F-12 | LOW | `typescript/test/parity.test.ts:254`, `294-295` | An unchecked `as Record<string, unknown>` cast, and `JSON.parse` output typed by annotation without validation. The owner's `TYPESCRIPT.md` forbids unchecked `as` casts and makes no exception for tests. No wrong result is known. | Source reading. The owner may accept this instead of repairing it. |

_Table 1. Findings that hold READY back, by severity. Line numbers are at the reviewed head._

## Path to READY

| Repair | Finding | What must change | How to check it |
| --- | --- | --- | --- |
| R-1 | F-1 | Apply the bracket-access rule only when the node has no `?.` token, and add a `differentModule` row for `user.id` against `user?.["id"]`. | The row fails at `97043b04` and passes after. |
| R-2 | F-4 | Two modules that are both empty are not a match; add a run test. | In-memory ports returning empty text give `ok: false`. |
| R-3 | F-4 | The summary record and the `--human` line give the compared pairs apart from the not-lowered cases, and `README.md:78` quotes the line the run then prints. | The real run shows 53 matched and 22 not lowered. |
| R-4 | F-4 | `README.md:107` says that a fixture which matched and no longer exists at the new revision is not listed, so the fixture counts must be compared by hand. | The sentence is true of `judge.ts:142-158`. |
| R-5 | F-7 | Tests that run the command as a process: a wrong revision exits 2 with a valid error record; an unexpected case exits 1 and every stdout line validates against its schema; the `--human` lines. | Both `cli.ts` mutant patches on the evidence branch make `bun test` fail. |
| R-6 | F-2 | A module with a syntax diagnostic is never the same as anything; add rows. | The three probe pairs report a difference. |
| R-7 | F-3 | Collect comments with parser context; add rows for the template and regex cases. | The three probe pairs report a difference. |
| R-8 | F-3 | `README.md:96` says comments are compared as a sequence and that the declaration a line comment sits beside is not compared; or compare position in code. | The sentence is true of the moved-comment probe. |
| R-9 | F-6 | `README.md:98` and Table 2 name `notLowered`, say an unlisted unlowered schema fails, and say the only recordable outcome is `external-refuses` with its exact message. | Each sentence is true of `judge.ts:97-139` and the expectations schema. |
| R-11 | F-9 | README Table 1 says what the code ignores (a bare `//` anywhere in the built-in module, any banner text, quoted names and bracket access in every module, the separator after every member); or the code is narrowed to the rows. | Each row is true of `syntax.ts:18,41-74`. |
| R-15 | F-12 | Build the mutable copy at `parity.test.ts:254` without a cast, and keep parsed lines `unknown` until a validator has run. | `bun run typecheck` and `bun test` pass with no `as` other than `as const` in the file. |

_Table 2. The exact set of repairs that would make this READY. Every repair is a proposal; none was implemented or run. After each code repair the real run at the pin must still exit 0._

## Batched follow-ups

These do not change the verdict.

- F-5 (LOW): 4 of the 31 declaration matches compare only the 41-byte header comment (operation documents with no schema types), and 5 of the 22 codec matches compare only the fixed prelude. `CHANGELOG.md:10` could say so in one sentence.
- F-8 (LOW), with the code part of F-4: the revision check covers the checkout's `HEAD`, not the binary, the index or a modified tree; a reused `--work-dir` can supply an earlier run's built-in output; and nothing records how many fixtures the pinned revision has, so a run on fewer still passes. CI is not affected.
- F-10 (LOW): a red job keeps no outputs, the work directory is printed only with `--human`, and a case where Wesley produced no IR is labelled `external-refuses`.
- F-11 (INFORMATIONAL): small wording points in the README and changelog.

## Not checked

- Token positions in the 53 real matches were not independently compared; the independent diff used token multisets per case.
- The `cargo` rows of the pull request's verification table and the author's three mutants were not reproduced; the review ran six mutants of its own.
- Only hand-written module pairs were tried against the comparison.
- The review did not execute the workflow; its result is read from the job log.
- `main` has no branch protection and no rulesets, so no check, including `parity`, is required to merge. That setting predates this change.
- No formal GitHub review was submitted: the pull request is self-authored. The verdict is recorded here.
- Six mutant worktrees and a local clone of the pinned Wesley checkout are kept on the reviewing machine and are not on the evidence branch. The emitter work directories were left out as well.
- The evidence branch holds a copy in which machine paths are replaced by placeholders; nothing else was altered. Its `REDACTION.md` lists what was left out.

## Decision check

A fresh-context checker reopened the cited source and reran the saved probes. Its first check returned "revise and recheck": it raised F-9 from informational to a required repair, reduced R-4 to wording, and asked for a ruling that became F-12. Its recheck of the corrected edition returned "issue as drafted" with three wording corrections, which are applied. The recheck continued the checker's own context. The current case file on the evidence branch is `round-1/case-corrected.md`; it replaces `round-1/case.md`, whose erratum timestamps were wrong.
