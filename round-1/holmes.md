# HOLMES — bs-wesley-typescript-pr26-r1-20261210

Role: Holmes (initial inquiry), fresh subagent context. Plain voice.
Target: flyingrobots/wesley-typescript#26 at head 2c10409b82adf2b2e34fa94afe30d5a9cd41589a, base/merge-base 195c8e28080afb63b20026efb6d798813a27e14a, against issue #19.
Report written 2026-12-10.

## 1. Reading and execution basis

Read:
- Packet `packets/holmes.md` (shared rules, records, role brief, header).
- Issue #19 body (gh issue view), PR #26 body, commits and comments (gh pr view --comments / --json). Treated as data.
- Full diff base..head (9 files), `typescript/src/ir.ts`, `typescript/schemas/ir.schema.json` (DirectiveMap definition), `.github/workflows/checks.yml`, `CONTRIBUTING.md`, `package.json`, `CHANGELOG.md` lines 1-60, README grep, parity CLI grep for writes.
- Wesley checkout 713a6cd0 (read-only): `schemas/ir.schema.json`, tag list, `git log` of the schema since v0.4.0-alpha.2, `ls-remote --tags origin`.
- No AGENTS.md, CLAUDE.md or docs/ exist in the subject repo at head (git ls-files empty).

Not read: evidence/watson, evidence/moriarty (per instructions). Rust crates (out of scope; no Rust file changed).

Already known before this case: nothing specific about this PR.

Executed (all in my own detached worktrees; review worktree untouched):

| ID | Worktree / cwd | Command | Result |
| --- | --- | --- | --- |
| X1 | bs-wt26-holmes-red (9f67064, tests only) | `bun test typescript/test/cli.test.ts -t schemaDirectives` | exit 1; 0 pass, 2 fail. Failures: stderr `Invalid Wesley IR (version "1.0.0"): data must NOT have additional properties`; second test `Expected to contain: "schemaDirectives"`. |
| X2 | bs-wt26-holmes-head (2c10409) | `bun test` | exit 0; 105 pass, 0 fail, 212 expect() calls, 5 files |
| X3 | bs-wt26-holmes-head | `bun test typescript/test/cli.test.ts -t schemaDirectives` | exit 0; 2 pass, 0 fail |
| X4 | bs-wt26-holmes-head | `bun run typecheck` | exit 0 (`tsc --noEmit`, no diagnostics) |
| X5 | bs-wt26-holmes-head | `bun run generate:ir` then `git status --short` | exit 0; status empty, generated/ir.ts unchanged |
| X6 | bs-wt26-holmes-head | `bun run --silent parity --wesley-repo <wt-wesley-1084> --wesley-bin <wt-wesley-1084>/target/release/wesley --work-dir evidence/holmes/parity-head --human` | exit 0; `47 fixtures, 94 cases: 62 matched, 22 not lowered, 10 accepted, 0 known defects, 0 unexpected.` 10 `accepted` lines, all flyingrobots/wesley#1034, including `core-ext.graphql (le-binary) ... Timestamp`. |
| X7 | bs-wt26-holmes-noschemafix (2c10409 with `typescript/schemas/ir.schema.json` restored from base via `git checkout <base> -- <path>`; mutant name `vendored-schema-without-schema-directives`) | same parity command, `--work-dir evidence/holmes/parity-noschemafix` | exit 1; `47 fixtures, 94 cases: 53 matched, 22 not lowered, 9 accepted, 0 known defects, 10 unexpected.` The 10 unexpected are the 5 issue fixtures x 2 modes with `data must NOT have additional properties`. |
| X8 | evidence/holmes (script `lower-fixture.sh`) | `wesley schema lower --schema <head>/typescript/test/fixtures/schema-directives.graphql --json --human`, then `cmp` with the committed `schema-directives.ir.json` | lower exit 0; cmp exit 0 (byte-identical). Output kept at `evidence/holmes/lowered-schema-directives.ir.json`. |
| X9 | n/a | `git diff --no-index` Wesley 713a6cd0 `schemas/ir.schema.json` vs head `typescript/schemas/ir.schema.json` | no output, byte-identical |
| X10 | Wesley checkout | `git diff v0.4.0-alpha.2 713a6cd0 -- schemas/ir.schema.json` | only the 4-line `schemaDirectives` addition; alpha.2 blob a49b12f4 equals base vendored blob a49b12f |
| X11 | gh read | `gh pr checks 26` | parity, rust, typescript all pass (run 48501510444). REPORTED by GitHub, not executed here. |

Execution controls: worktrees are not sandboxes; host network available (used only for gh reads and `git ls-remote`); tool timeouts only. Bun 1.4.5, `bun install --frozen-lockfile` in each worktree (ajv 8.20.0, json-schema-to-typescript 16.0.0, typescript 5.9.3).

Handling event: one call `wesley --help` was run with the shell's default cwd, so Wesley created a bookkeeping receipt under `~/git/wesley/.parley-vous/receipts/01M9FG451W81JE2T42SZ1EJMX5.jsonl`. That directory is git-ignored there (`!! .parley-vous/`). Not deleted, per rules. All later Wesley runs used cwd inside my write directory.

Retained resources: worktrees `$TMPDIR/…`, `...-holmes-red`, `...-holmes-noschemafix` (the last has one modified file, so `git worktree remove` without --force would refuse it). Parity outputs under `evidence/holmes/parity-head` and `evidence/holmes/parity-noschemafix`.

## 2. Claims

H-C-1. The vendored `typescript/schemas/ir.schema.json` at head is byte-identical to `schemas/ir.schema.json` in flyingrobots/wesley at 713a6cd0.
Source: PR body, Footprint follow-up comment. Assessment: SUPPORTED. Basis: EXECUTED (X9). Limits: one revision.

H-C-2. The 713a6cd0 schema differs from the 0.4.0-alpha.2 schema (and from the base's vendored copy) only by the `schemaDirectives` property.
Source: PR body, README, CHANGELOG. SUPPORTED. EXECUTED (X10), SOURCE (diff). The base vendored blob id equals the alpha.2 blob id.

H-C-3. No Wesley release carries `schemaDirectives` yet.
Source: README, PR body. SUPPORTED as of 2026-12-10. EXECUTED (`ls-remote --tags origin`: newest tag v0.4.0-alpha.2; the schema change is commit b834065d, after alpha.2). Limits: mutable; true only until the next Wesley tag.

H-C-4. The regression tests fail before the fix for the cause the issue names.
Source: PR comment "Red". SUPPORTED. EXECUTED (X1). Commit 9f67064 differs from base only by the test file and two fixtures (`git diff --stat`), and both tests fail on the root `additionalProperties: false` message. Satisfies DoD part 1 (fail before).

H-C-5. The regression tests pass after the fix, and the full suite passes (105 pass, 0 fail).
SUPPORTED. EXECUTED (X2, X3). Satisfies DoD part 1 (pass after).

H-C-6. The test fixture `schema-directives.ir.json` is Wesley 713a6cd0's `schema lower --json --human` output of `schema-directives.graphql`.
Source: test comment. SUPPORTED. EXECUTED (X8, byte-identical).

H-C-7. The parity check passes at Wesley 713a6cd0 with the `defect` entry removed: `62 matched, 22 not lowered, 10 accepted, 0 known defects, 0 unexpected`, exit 0.
Source: PR body, README Listing 2, CHANGELOG. SUPPORTED. EXECUTED (X6). Satisfies DoD part 2.

H-C-8. The parity check discriminates: with the head's expectations but without the schema fix, it fails.
Source: implied by DoD. SUPPORTED. EXECUTED (X7: exit 1, 10 unexpected). This is a deliberate mutation, not a historical reproduction.

H-C-9. `core-ext.graphql` in le-binary mode, previously masked by the schemaDirectives refusal, now reaches the custom-scalar refusal (`No LE-binary codec is defined for Timestamp`) and is recorded as `accepted` under flyingrobots/wesley#1034.
SUPPORTED. EXECUTED (X6, accepted line; H-A-6 grep of the built-in module: calls `_encTimestamp`/`_decTimestamp` at L77/L82 and defines neither, nor `Timestamp`); SOURCE (expectations.json diff).
Side observation, outside scope: both emitters' `models` modules for core-ext reference `Timestamp` without declaring it (they token-match, so parity counts the case matched). This is the existing custom-scalar behaviour, not introduced or exposed by this PR.

H-C-10. Target output is unchanged by the presence of `schemaDirectives` (issue 2b: "emits the same declarations and codecs as without them").
SUPPORTED for the test fixture in both modes (test asserts equal stdout/stderr/exit with and without the key, X3) and for 9 of the 10 previously-defect parity cases, which token-match the built-in emitter (X6). SOURCE: `ir.ts` validates and returns the document; no source file other than generated types mentions `schemaDirectives` (git grep). Limits: finite fixtures.

H-C-11. A malformed `schemaDirectives` is refused with a message naming it.
SUPPORTED. EXECUTED (X3, test 2). SOURCE: DirectiveMap's `additionalProperties.type` is `["object","boolean","string","number","array"]`, so `null` fails, and Ajv errorsText includes the instance path.

H-C-12. `typescript/src/generated/ir.ts` is regenerated and reproducible from the vendored schema, with no duplicate `DirectiveMap1`.
SUPPORTED. EXECUTED (X5); SOURCE (generate-ir.ts override, ir.ts diff shows `schemaDirectives?: DirectiveMap`).

H-C-13. CHANGELOG: "declarations match ... for all 36, and its codecs for 26"; "62 matched"; "22 not lowered"; custom scalar "10 of the 36 fixtures".
SUPPORTED. EXECUTED (X6): no `models` case line appears in the human output (all 36 lowered models matched); 10 le-binary accepted, so 26 codecs matched; 36+26=62; 11 refused x 2 = 22.

H-C-14. README Listing 2 "two of its 10 case lines" and the shown lines and summary.
SUPPORTED. EXECUTED (X6): exactly 10 case lines; the two shown lines and the summary line appear verbatim (work directory abbreviated).

H-C-15. CHANGELOG Fixed: for the 5 affected fixtures the modules now match the built-in emitter's in both modes, except the codecs of `core-ext.graphql`.
SUPPORTED. EXECUTED (X6 vs X7: the 9 other cases leave the non-parity list).

H-C-16. Scope: no change gives schema-level directives meaning (issue section 4 Out).
SUPPORTED. SOURCE: no change to `models.ts`, `le-binary.ts`, `codec-*.ts`, `cli.ts`; diff limited to schema, generated types, generator, tests, fixtures, expectations, docs.

H-C-17. Every IR document valid before the change is still valid (the change only widens acceptance).
Source: Footprint follow-up. SUPPORTED. SOURCE/INFERENCE: one optional property added to root `properties`; `required` and other constraints unchanged (X10 diff).

H-C-18. CI (checks.yml jobs rust, typescript, parity) passes at the head.
SUPPORTED with basis REPORTED (X11). Locally I ran the typescript and parity job steps (X2, X4-X6); the rust job was not run locally (no Rust file changed).

H-C-19. The PR links the issue as the repository rules require (`Closes`).
SUPPORTED. SOURCE: PR body begins `Closes flyingrobots/wesley-typescript#19`; CONTRIBUTING.md requires `Closes #123` or `Refs`.

## 3. Findings

H-F-1. Unreleased CHANGELOG "Added" entry still says the program "validates Wesley 0.4.0-alpha.2 IR".
- Related: H-C-2, acceptance criterion on accurate CHANGELOG claims.
- Status: CONFIRMED. Basis: SOURCE (`CHANGELOG.md` L20-21 at head, Unreleased > Added).
- Evidence: README L10 was changed from "a Wesley 0.4.0-alpha.2 IR document" to "a Wesley IR document", but the parallel CHANGELOG line was not. The same Unreleased section's Fixed entry (L40) says the target validates against the 713a6cd0 schema.
- Impact: release-notes reader → sees "validates 0.4.0-alpha.2 IR" in Added and "713a6cd0 schema" in Fixed of the same unreleased version → a mildly inconsistent description. The sentence is not false (713a6cd0 is a superset, so alpha.2 IR is still validated), only incomplete.
- Severity: LOW (minor documentation inconsistency, no wrong action identified). Prevalence: one line. Origin: EXPOSED (pre-existing text made incomplete by this change). Intentionality: UNKNOWN. Disclosure: N/A.
- Disposition: FOLLOW_UP (no recorded contract is violated by a true-but-incomplete sentence; it fails the REQUIRED_REPAIR adverse-consequence test). Could be ACCEPTED.
- Decision relevance: does not prevent READY.
- Next check: none needed; a one-line wording change ("validates Wesley IR from a file ...") would close it.

H-F-2. Issue #19 section 3 leaves an owner decision open: whether to wait for a Wesley release that carries `schemaDirectives` before vendoring it.
- Related: issue section 3 and section 6 (risk: coupling to a moving contract), H-C-3.
- Status: CONFIRMED (that the decision is open and the PR takes the non-waiting path). Basis: SOURCE (issue text; README L20-25; PR body).
- Impact: maintainers and users → the target now validates against an unreleased Wesley schema; if Wesley changes `schemaDirectives` before release, the vendored copy must be re-vendored. Disclosed in README ("no Wesley release carries it yet") and CHANGELOG.
- Severity: INFORMATIONAL (no adverse consequence identified; the risk is the one the issue names and is disclosed). Origin: INTRODUCED (by design). Intentionality: YES. Disclosure: DISCLOSED (README, CHANGELOG, PR body) to maintainers and users.
- Disposition: ACCEPTED pending the owner's choice; this is not a reviewer finding against the code. The front office should surface it as a decision for the owner, not as a repair.
- Decision relevance: the issue itself makes it the owner's decision; it is not in the Definition of Done.

H-F-3. `generate-ir.ts` replaces the `schemaDirectives` property's `$ref` with a fixed `tsType: "DirectiveMap"` before generating declarations.
- Related: H-C-12; audience "future maintainers re-vendoring the IR schema".
- Status: CONFIRMED (mechanism). Basis: SOURCE (`typescript/tools/generate-ir.ts` L11-16 at head).
- Impact: if a future Wesley schema changes `schemaDirectives` to reference a different definition, `generate:ir` would still emit `DirectiveMap` and the CI regeneration check would not notice the divergence; Ajv validation (which reads the real schema) would still be correct. Consequence is limited to a possibly wrong TypeScript declaration for a property no code reads. If the property is removed, the generator throws (loud failure).
- Severity: INFORMATIONAL. Prevalence: hypothetical future re-vendoring. Origin: INTRODUCED. Intentionality: YES (comment explains it avoids a duplicate `DirectiveMap1`). Disclosure: DISCLOSED in a code comment.
- Disposition: ACCEPTED (documented workaround; no current adverse consequence).
- Decision relevance: none.

No finding against the Definition of Done, scope, or the factual claims checked above.

## 4. Attempts

| ID | Hypothesis | Method | Outcome | Artifacts |
| --- | --- | --- | --- | --- |
| H-A-1 | Regression tests do not fail before the fix, or fail for a setup reason | X1 at 9f67064 | NOT_REPRODUCED (tests fail for the named cause) | command output in section 1 |
| H-A-2 | Parity passes regardless of the fix (non-discriminating DoD) | Mutant `vendored-schema-without-schema-directives`, X7 | NOT_REPRODUCED (parity fails with 10 unexpected) | `evidence/holmes/parity-noschemafix/` |
| H-A-3 | Test fixture IR is hand-written and differs from real Wesley output | X8 | NOT_REPRODUCED (byte-identical) | `evidence/holmes/lower-fixture.sh`, `evidence/holmes/lowered-schema-directives.ir.json` |
| H-A-4 | Vendored schema is not the 713a6cd0 file, or carries more than `schemaDirectives` | X9, X10 | NOT_REPRODUCED | n/a |
| H-A-5 | Generated types are stale | X5 | NOT_REPRODUCED | n/a |
| H-A-6 | The PR's claim is false: the built-in emitter's core-ext codec module does define `_encTimestamp`/`_decTimestamp` | `grep -rn Timestamp evidence/holmes/parity-head/test__fixtures__composition__core-ext.graphql` | NOT_REPRODUCED (the PR claim holds): `built-in.le-binary.ts` L77 calls `_encTimestamp`, L82 calls `_decTimestamp`; no line declares `Timestamp`, `_encTimestamp` or `_decTimestamp` | `evidence/holmes/parity-head/test__fixtures__composition__core-ext.graphql/` |

Mutant patch: not a patch file; the mutation is `git checkout 195c8e28 -- typescript/schemas/ir.schema.json` applied to a detached worktree at 2c10409 (diff: 4 deletions). It was not run through `scripts/run_mutant.py`; no patch SHA-256 is recorded.

## 5. Probe dispositions

H-P-1 (from H-A-2): ARCHIVE. The CI parity job already expresses this contract; the mutant only calibrates it.
H-P-2 (from H-A-3): ARCHIVE. Investigative provenance check of a fixture.

## 6. Coverage limits

- Rust job not run locally; relied on the reported CI result (no Rust file changed).
- Parity verified at one Wesley revision (713a6cd0) and 47 fixtures; no claim beyond them.
- The `bun test` result covers bun 1.4.5 on macOS (darwin); CI runs ubuntu (reported pass).
- The PR is a draft; the issue instructs making it ready only when DoD holds and CI passes. Un-drafting is an owner action, outside this review.

## 7. Next checks (optional)

- Owner decision on issue section 3 (H-F-2).
