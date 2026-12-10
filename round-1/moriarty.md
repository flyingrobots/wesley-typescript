# MORIARTY — case bs-wesley-typescript-pr26-r1-20261210

Role: Moriarty (initial inquiry), plain voice. Target: flyingrobots/wesley-typescript#26 at head
2c10409b82adf2b2e34fa94afe30d5a9cd41589a, base/merge-base 195c8e28080afb63b20026efb6d798813a27e14a.
This is testimony only: no case verdict, Repair Menu or decision check.

## Execution and isolation basis

- Host: macOS, bun 1.4.5, ajv 8.20.0, json-schema-to-typescript 16.0.0, typescript 5.9.3 (bun install --frozen-lockfile in each of my worktrees).
- Isolation: separate detached git worktrees only (not sandboxes). Network not restricted; used only for `git ls-remote` (tag listing) and one `gh pr view` read. Credentials not inspected. Limits: tool timeouts only.
- My worktrees (left in place, none removed; m1–m3 hold applied mutant patches, so `git worktree remove` without `--force` would refuse them):
  - $TMPDIR/… (head, clean after `generate:ir`)
  - $TMPDIR/… (9f67064, the test-only RED commit)
  - $TMPDIR/… -m2, -m3 (head plus one mutant patch each)
- Wesley: read-only checkout $TMPDIR/… (713a6cd0), its built `target/release/wesley`. Wesley ran with cwd in my write directory (probes) or with `--work-dir` under it (parity).
- Did not read evidence/holmes or evidence/watson. Did not touch ~/git/wesley-typescript beyond `git worktree add`.

## Read

Full diff base..head (9 files); typescript/src/ir.ts; typescript/parity/judge.ts (L80–184) and cli.ts (L80–200); .github/workflows/checks.yml; CHANGELOG.md (whole); CONTRIBUTING.md (grep); expectations.json (jq); PR #26 body (gh read). Wesley `schemas/ir.schema.json` at 713a6cd0 and v0.4.0-alpha.2.

## Attempts

### M-A-1 Vendored schema is not Wesley's at 713a6cd0, or differs from alpha.2 by more than `schemaDirectives`
- Method (SOURCE/EXECUTED): `git diff --no-index` of wt-wesley-1084/schemas/ir.schema.json against the head's typescript/schemas/ir.schema.json: empty. `git diff v0.4.0-alpha.2 713a6cd0 -- schemas/ir.schema.json` in Wesley: the single 4-line `schemaDirectives` hunk; blob ids a49b12f→05ea3cb, the same ids as base→head in this repo.
- Release claim: `git ls-remote --tags` on flyingrobots/wesley lists only `v0.4.0-alpha.2` among v0.4*/v0.5*/v1* (2026-12-10). Local Wesley clone: no change to ir.schema.json in 713a6cd0..origin/main.
- Outcome: NOT_REPRODUCED. README L20–24 and CHANGELOG Fixed claims about the schema and "no Wesley release carries it yet" held.

### M-A-2 The regression test does not fail before the fix (DoD: fails before, passes after)
- Historical reproduction: worktree at 9f67064 (adds only the test and fixtures; `git diff --stat` base..9f67064 shows 3 test files). `bun test typescript/test/cli.test.ts --test-name-pattern schemaDirectives`: exit 1, 2 fail. Failure 1: stderr `Invalid Wesley IR (version "1.0.0"): data must NOT have additional properties`. Failure 2: same message lacks `schemaDirectives`. JUnit: evidence/moriarty/red-9f67064.junit.xml.
- GREEN: head worktree `bun test`: 105 pass, 0 fail (5 files). `bun run typecheck`: exit 0. `bun run generate:ir` then `git status --porcelain`: empty, so the committed ir.ts is reproducible.
- Outcome: NOT_REPRODUCED (the test does fail before the fix, for the expected reason).

### M-A-3 Mutant `schema-omits-schema-directives` (patch sha256 fe3a02fae694f306e2fbc68da4d2081ffa9a2a9450a949a4cbc60e60a7d26abb)
- Patch: evidence/moriarty/mutants/schema-omits-schema-directives.patch (removes the property from the head schema only). Worktree m1. Command: `bun test typescript/test/cli.test.ts --test-name-pattern schemaDirectives`.
- expected_red: IR with schemaDirectives refused as additional property.
- Result: exit 1, both tests fail with `data must NOT have additional properties`. Matches expected_red: KILLED. JUnit: mutants/schema-omits-schema-directives.junit.xml.

### M-A-4 Mutant `schema-directives-accept-anything` (sha256 032a49ecca942b538f30a606cd3fc4dcdc8ea486283815fcb58c5436687de09a)
- Patch drops the `$ref` so any value passes. Worktree m2. Same command.
- expected_red: a non-directive-map `schemaDirectives` is accepted.
- Result: exit 1; "refuses schemaDirectives that is not a directive map" fails at `expect(output.code).not.toBe(0)` (it exited 0). KILLED. JUnit: mutants/schema-directives-accept-anything.junit.xml.

### M-A-5 Mutant `generate-ir-without-directive-map-override` (generator comment claim)
- Patch: mutants/generate-ir-without-directive-map-override.patch (removes the `properties` override in generate-ir.ts). Worktree m3. `bun run generate:ir`, then `git diff`.
- Result: ir.ts gains `schemaDirectives?: DirectiveMap1` and a duplicate `export interface DirectiveMap1`, and loses the JSDoc. The code comment's claim holds. CI's `bun run generate:ir && git diff --exit-code -- typescript/src/generated/ir.ts` would fail on this (INFERENCE from the non-empty diff; the CI step was not run).
- Outcome: NOT_REPRODUCED as a defect; claim confirmed.

### M-A-6 Parity numbers and the DoD "parity passes with the defect entry removed"
- Command (cwd head worktree): `bun run --silent parity --human --wesley-repo .../wt-wesley-1084 --wesley-bin .../wt-wesley-1084/target/release/wesley --work-dir evidence/moriarty/parity-head`. Exit 0.
- Output: 10 `accepted` lines, all `le-binary`, all flyingrobots/wesley#1034 (DateTime ×7, Timestamp core-ext, UUID ecommerce, ItemCode catalog); summary `47 fixtures, 94 cases: 62 matched, 22 not lowered, 10 accepted, 0 known defects, 0 unexpected.` This matches README Listing 2 and the CHANGELOG counts (36 models matched, 26 codecs matched, 10 custom-scalar fixtures).
- The 5 lowered IRs carrying `schemaDirectives` (grep of parity-head/*/ir.json): qw, collision, core-dup, core-ext, core. All version 1.0.0, all object values. Matches the CHANGELOG's "5 affected fixtures".
- Known-bad control: head code with the base expectations file (`--expectations` .../bs-wt26-moriarty-red/typescript/parity/expectations.json, work dir parity-head-base-expectations). Exit 1: `53 matched, 22 not lowered, 9 accepted, 0 known defects, 10 unexpected`. Nine cases now `match` where a defect was recorded, and core-ext le-binary now shows the Timestamp refusal. judge.ts L102–144 (SOURCE): an entry whose outcome or message no longer occurs gives `unexpected`. So leaving the defect entry in would fail CI, and removing it plus adding the core-ext `accepted` entry is required for parity to pass.
- PR body claim that the built-in core-ext codec calls `_encTimestamp`/`_decTimestamp` without defining them: 2 matching lines in parity-head/test__fixtures__composition__core-ext.graphql/built-in.le-binary.ts; no `function _encTimestamp`, `function _decTimestamp`, `const _encTimestamp` or `Timestamp =` definition. Held.
- Outcome: NOT_REPRODUCED.

### M-A-7 IR shapes beyond the test fixture: version 1.1.0, repeatable directives (array), no-argument directive (`true`), null and list arguments, with `--operations`, both modes
- Setup failure kept: probes/p1-mixed.graphql. Wesley refused it (`duplicate non-repeatable directive '@note' at SCHEMA`, probes/p1-mixed.lower.err). That was my schema error, not a product result.
- probes/p2-mixed.graphql, run by `bash .../probes/run-probe.sh p2-mixed`. Wesley lowered it to version `1.1.0` with `schemaDirectives` `{"tag":[{"name":"a"},{"name":"b"}],"flag":true,"note":{"text":null},"nums":{"values":[1,2]}}`. The head target, `--human` with `--operations`, exited 0 with empty stderr in models and le-binary, and printed the same bytes with and without `schemaDirectives` (jq `del`). Default JSON Lines output (probes/run-jsonl.sh) was also the same with and without, in both modes.
- Built-in emitter side of the claim "neither do they in the built-in emitter": probes/p3-nodirs.graphql is p2 without the schema directives. The built-in `emit typescript` and `emit le-binary-typescript` outputs for p2 and p3 are byte-identical (`git diff --no-index --stat` empty). The target's p2 and p3 model outputs are also identical.
- Source check: no code iterates the whole IR document (grep for Object.keys/entries/spread in typescript/src). `schemaDirectives` is validated and then unused.
- Outcome: NOT_REPRODUCED. Limits: one hand-written schema, Wesley 713a6cd0 only.

### M-A-8 Ajv strict mode and the `$ref` with a sibling `description`
- Hypothesis: Ajv strict mode warns or throws on the draft-07 `$ref` sibling.
- SOURCE/EXECUTED: the regression test asserts `stderr` is `""` on a valid run and passes at head, and every probe run had empty stderr. Outcome: NOT_REPRODUCED.

### M-A-9 Stale documentation left by the change
- SOURCE: grep for `0.4.0-alpha.2` across the head tree. Hits: README L22 (updated, accurate) and CHANGELOG.md L20, the Unreleased "Added" entry `A standalone Bun program validates Wesley 0.4.0-alpha.2 IR from a file or standard input…`, which the PR did not change. See M-F-1.
- Outcome: CONFIRMED_FINDING (M-F-1).

### M-A-10 Generator override hides a future schema change (re-vendoring)
- SOURCE: generate-ir.ts at head, L11–16, replaces `schemaDirectives` with `{ description, tsType: "DirectiveMap" }` and keeps only the description from the vendored schema. If a later vendored schema pointed `schemaDirectives` at a different definition, Ajv would validate the new shape while the generated TS type stayed `DirectiveMap`. CI's drift check regenerates with the same override, so it would not notice. If the property were removed, the `.description` access would throw: a loud failure.
- Outcome: INCONCLUSIVE as a defect (hypothetical future input; nothing wrong today). Recorded as M-F-2, INFORMATIONAL.

## Findings

### M-F-1 CHANGELOG "Added" entry still says the program validates Wesley 0.4.0-alpha.2 IR
- Related: acceptance criterion 5 (documentation and CHANGELOG accurate); README L10 and L20–24 at head.
- Status: CONFIRMED. Basis: SOURCE. Evidence: repo:CHANGELOG.md#L20-L21@2c10409b82adf2b2e34fa94afe30d5a9cd41589a. The PR changed the README's matching wording ("a Wesley 0.4.0-alpha.2 IR document" became "a Wesley IR document") but left this line.
- Impact: a reader of the Unreleased notes takes the accepted input to be alpha.2 IR → users of the Bun target and maintainers → they get a narrower picture of the accepted input than the README and the Fixed entry give. Read literally, the line is still true (alpha.2 IR validates under the new schema), and the Fixed entry 20 lines below states the new schema.
- Severity: LOW. The line is incomplete and inconsistent with the README, not false, and the same section corrects it.
- Prevalence: one line. Origin: PRE_EXISTING line, made stale by this change (EXPOSED). Intentionality: UNKNOWN. Disclosure: N/A.
- Disposition: FOLLOW_UP. The front office decides whether criterion 5 makes it a THIS_CHANGE edit.
- Decision relevance: does not by itself prevent the scoped decision under the adverse-consequence rule. Flagged because criterion 5 is about doc accuracy.
- Next check: none needed beyond reading the line.

### M-F-2 Generator pins `schemaDirectives` to `DirectiveMap` independently of the vendored schema
- Related: future maintainers re-vendoring the IR schema.
- Status: CONFIRMED as a mechanism; no present defect. Basis: SOURCE, plus EXECUTED M-A-5 for the reason the override exists. Evidence: repo:typescript/tools/generate-ir.ts#L11-L16@2c10409b82adf2b2e34fa94afe30d5a9cd41589a.
- Impact (conditional): if a future Wesley schema changes `schemaDirectives` to something other than `#/definitions/DirectiveMap` → maintainers re-vendoring → the generated TS type disagrees with what Ajv validates, and CI does not report it. Trigger is hypothetical.
- Severity: INFORMATIONAL (no adverse consequence today). Origin: INTRODUCED. Intentionality: YES (commented workaround for `DirectiveMap1`). Disclosure: DISCLOSED in the code comment and PR body.
- Disposition: FOLLOW_UP (cannot be REQUIRED_REPAIR at INFORMATIONAL).
- Decision relevance: none for this decision.

## Survived safeguards (evidence against accusation)

- The vendored schema is byte-identical to Wesley 713a6cd0, and the only change from alpha.2 is `schemaDirectives` (M-A-1).
- The regression test fails before the fix for the expected reason (M-A-2), and kills both schema mutants (M-A-3, M-A-4).
- Parity reproduces the documented numbers, and the check enforces removal of the stale defect entry (M-A-6).
- Version 1.1.0, array, boolean, null-argument and list-argument shapes of `schemaDirectives` pass and do not change output in any mode or output format tried (M-A-7). The built-in emitter's output also did not change with schema directives in that probe.

## Faulty-probe corrections

- p1-mixed (M-A-7) was a setup failure: an invalid schema of mine. It is kept, and no conclusion is drawn from it.

## Limits and untried vectors

- No Wesley revision other than 713a6cd0 (and alpha.2 for the schema diff only). IR from Wesley after 713a6cd0 is untested; no schema change there was seen in the local clone.
- The CI run was not reproduced on Linux or Node 22; the CI status is REPORTED by the case header.
- The browser bundle path (CHANGELOG L41) was not exercised; source shows it imports the same schema JSON.
- Only one hand-written extra schema shape (p2) plus the 5 Wesley fixtures. This certifies nothing beyond those inputs.
- The PR's comments with its red and green runs were not read. I used my own reproductions instead.
- Mutants were run as direct worktree trials, not through run_mutant.py, so there is no result.json. The patches and JUnit outputs are kept under evidence/moriarty/mutants/.
