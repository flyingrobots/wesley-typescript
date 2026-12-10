# Moriarty testimony: case bs-wts-18-r1

Role: falsification and probe validation. Fresh context. Plain voice.

Target: flyingrobots/wesley-typescript pull request 18 at head `97043b040d3ec6a6228c0238c5fe9fdb56129d86`, base `08d5c9b9d84d860a94dc2da15ef0a4817f6ca59b`.

All paths below that start with `E/` are relative to the write directory:
`<case>/evidence/moriarty`.

`HEAD_WT` is the sealed worktree `<tmp>/bs-wts-18-head`.
`PIN` is the pinned Wesley checkout `<tmp>/wt-wesley-1084`.

## Basis and declarations

- **Read:** the packet; `typescript/parity/{syntax,judge,run,cli}.ts`, `expectations.json`, `typescript/schemas/parity-expectations.json`, `typescript/test/parity.test.ts`, the diff of `.github/workflows/checks.yml`, `README.md`, `CHANGELOG.md`, `package.json`; `CONTRIBUTING.md`; `~/.agents/TESTING_STANDARDS.md`.
- **Not read:** the pull request body and comments, the issue text, sibling evidence directories, the other four global standards, the five output schemas other than the expectations schema.
- **Verified identities (EXECUTED):** `git -C HEAD_WT rev-parse HEAD` gave `97043b04…9d86`; `git -C PIN rev-parse HEAD` gave `713a6cd0eee2cf7679d3d77de7baad80008f1822`. `git status --short` was empty in both before and after all runs.
- **Execution controls:** bun 1.4.5 on macOS, no network sandbox, no credential protection beyond not using credentials, no CPU, memory or output limits. Isolation was separate directories only. No network was used by my commands.
- **Mutants** ran in six detached worktrees through `E/mutants/run-mutant.sh`, not through `scripts/run_mutant.py`. The commissioning message prescribed worktrees. I report exit status and output; recording KILLED is left to the reviewer.
- **Handling deviation:** I corrected one label in my own probe file (`E/probes/run-probe.ts`, "23" to "22") with `sed -i` and not with the Edit tool. No target or checkout file was affected.
- **Cloned checkout:** `E/index-probe/wesley-clone` is a local `git clone --no-hardlinks` of `PIN` made for attempt M-A-4. `PIN` itself was only read and its binary executed.

## Baseline (EXECUTED)

| Check | Command (cwd `HEAD_WT`) | Result | Artifact |
| --- | --- | --- | --- |
| Tests | `bun test` | exit 0, 81 pass, 0 fail, 166 expects | `E/mutants/baseline/tests.stderr.txt` |
| Types | `bun run typecheck` | exit 0 | `E/cli-probes/typecheck.txt` |
| Real run | `bun run parity -- --wesley-repo PIN --wesley-bin PIN/target/release/wesley --work-dir E/real-run/work` | exit 0; `fixtures 47, cases 94, parity 75, accepted 9, defects 10, unexpected 0, ok true` | `E/real-run/stdout.jsonl`, `E/real-run/exit.txt` |

_Table 1. Baseline results at the sealed head._

The real run's 94 cases were: 53 `match`, 22 `not-lowered`, 9 accepted refusals, 10 defect refusals. 53 files named `external.*.ts` exist in the work directory.

## Findings

Severity is judged by impact if triggered. Prevalence is stated separately. None of the false-match conditions in M-F-1 to M-F-3 occurs in the outputs of the real run at the pin: no emitted file contains a backtick or `?.` (`grep` over `E/real-run/work/*/*.ts`, 0 files).

### M-F-1. `v?.["id"]` compares equal to `v.id`

- **Status:** CONFIRMED. **Basis:** EXECUTED, SOURCE. **Severity:** MODERATE.
- **Where:** `typescript/parity/syntax.ts:41-47`. The bracket-access rule rewrites any `ElementAccessExpression` with a string-literal argument to a plain property access and never looks at `node.questionDotToken`.
- **Evidence:** `E/probes/compare-probe.out.jsonl`, case `optional-bracket-access`. Oracle: the transpiled modules, called with `undefined`. The first throws `TypeError`, the second returns `undefined`. `compareModules` returned `match`.
- **Impact:** if either emitter prints an optional bracket access where the other prints a plain access, then the check reports parity for codecs that behave differently on a missing value, and the owner removes the built-in emitter on that report.
- **Related criterion:** acceptance criterion 1. Optional chaining is not a spelling in README Table 1.
- **Prevalence:** not present at the pin. **Origin:** INTRODUCED. **Disclosure:** UNDISCLOSED to README readers.
- **Reproduce:** `bun E/probes/compare-probe.ts`.
- **Note:** `v?.["id"]` against `v?.id` is reported as a difference, so the rule also fails in the safe direction for the correct pairing.

### M-F-2. Comments after a template literal with a substitution are not compared

- **Status:** CONFIRMED. **Basis:** EXECUTED, SOURCE. **Severity:** LOW.
- **Where:** `typescript/parity/syntax.ts:83-92`. `commentsOf` runs the raw scanner over the text with no parser context. After `` `${x}` `` the scanner treats the closing backtick as the start of a new template and swallows text to the next backtick or the end of the file. A regular expression that contains a backtick has the same effect.
- **Evidence:** `compare-probe.out.jsonl`, cases `comment-after-template` (a dropped `// @ts-expect-error`; the type checker reports `TS2322` for one module and nothing for the other), `comment-after-template-text` (a different ordinary comment), `comment-after-backtick-regex`. All three returned `match`. The control `comment-without-template`, the same pair with a plain string, returned `differs (comment 0)`.
- **Impact:** if an emitter prints a template literal with a substitution, every comment after it stops being compared, against README Table 1's "every other comment must be identical".
- **Prevalence:** no backtick in any output at the pin. **Origin:** INTRODUCED. **Disclosure:** UNDISCLOSED.

### M-F-3. A module with syntax errors compares equal to a valid one

- **Status:** CONFIRMED. **Basis:** EXECUTED, SOURCE. **Severity:** LOW.
- **Where:** `typescript/parity/syntax.ts:114-117`. `ts.createSourceFile` recovers from errors and the result's parse diagnostics are never read. Tokens the parser skips between top-level statements are in no statement, so `statementsOf` (`syntax.ts:77-80`) never sees them.
- **Evidence:** `compare-probe.out.jsonl`, cases `stray-closing-brace` (0 against 1 syntax errors), `stray-tokens-between-statements` (0 against 2), `conflict-marker` (0 against 3; the hidden half of the conflict declared `A = number`). All returned `match`. Oracle: `ts.transpileModule(...).diagnostics`.
- **Impact:** if one emitter prints stray top-level tokens, the check reports parity between a module that compiles and one that does not.
- **Prevalence:** not seen at the pin. The external target prints through the compiler printer, so the exposed side is the built-in emitter. **Origin:** INTRODUCED. **Disclosure:** UNDISCLOSED.

### M-F-4. The position of a comment is not compared

- **Status:** CONFIRMED. **Basis:** EXECUTED, SOURCE. **Severity:** LOW.
- **Where:** `typescript/parity/syntax.ts:118-129`. Comments are compared as one flat list, apart from statements.
- **Evidence:** `compare-probe.out.jsonl`, case `comment-moved`: `// @ts-expect-error` in front of the first statement against the same comment in front of the second. Type checker: no errors against `TS2322, TS2578`. `compareModules` returned `match`.
- **Impact:** a comment attached to a different declaration is reported as parity. For a directive comment this changes whether the module type-checks.
- **Disclosure:** README Table 1 says comments must be identical "in the same order", which this satisfies; it does not say position is ignored. JSDoc comments are covered separately, because a JSDoc node is part of its statement's shape.

### M-F-5. The run passes when fixtures that should match are absent

- **Status:** CONFIRMED. **Basis:** EXECUTED, SOURCE. **Severity:** MODERATE.
- **Where:** `typescript/parity/cli.ts:119` lists fixtures with `git ls-files`, which reads the index. `cli.ts:188-194` checks only `HEAD`. `judge.ts:142-158` reports a missing fixture only when the expectations name it, and a fixture expected to match is named nowhere. `judge.ts:172` requires only that at least one record exists.
- **Evidence, real command:** `E/index-probe/`. In my clone of the pinned checkout I removed from the index the 22 fixtures the expectations do not name (`git rm --cached`; `HEAD` still `713a6cd0…`). The check exited 0 with `25 fixtures, 50 cases: 31 in parity, 9 accepted, 10 known defects, 0 unexpected`. Nine pairs of modules were compared, not 53.
- **Evidence, function level:** `E/probes/run-probe.out.jsonl`, scenario `only-unlowered-and-defect-fixtures`: an expectations document that records only unlowered fixtures and both-mode refusals, with a listing of exactly those, gives `ok: true` with 0 pairs compared and `parity: 22`.
- **Impact:** if the index differs from `HEAD`, or a later pinned revision drops or renames fixtures that used to match, then the job stays green while comparing fewer modules, and a maintainer reading green takes it as the full comparison. The only trace is the fixture count in the summary line.
- **Related criteria:** acceptance criterion 2. With the committed file the floor is 9 compared pairs, not 0. Also the README sentence "it lists every case whose outcome changed": a removed fixture that matched is not listed.
- **Prevalence:** not triggered in CI today, where the checkout is fresh. **Origin:** INTRODUCED. **Disclosure:** UNDISCLOSED.
- **Reproduce:** `bun typescript/parity/cli.ts --wesley-repo E/index-probe/wesley-clone --wesley-bin PIN/target/release/wesley --work-dir E/index-probe/work --human` from `HEAD_WT`.

### M-F-6. A reused work directory supplies built-in output the emitter did not write

- **Status:** CONFIRMED mechanism, HYPOTHESIS trigger. **Basis:** EXECUTED, SOURCE. **Severity:** LOW.
- **Where:** `typescript/parity/cli.ts:134-137`. When `wesley emit` exits 0, the port reads `built-in.<mode>.ts` from the work directory without checking that this run wrote it.
- **Evidence:** `E/stale-probe/`. `fake-wesley.sh` replays the lowered IR from the real run and, for `emit`, exits 0 and writes nothing (72 such calls logged in `fake-wesley.log`). With a fresh `--work-dir` the check exits 2 (`ENOENT … built-in.models.ts`). With `--work-dir` set to a copy of the earlier real run's directory it exits 0 with the full passing summary `47 fixtures … 75 parity … 0 unexpected`, although no built-in emitter ran.
- **Impact:** if a `wesley` binary exits 0 without writing its output and the work directory holds an earlier run's files, the check passes on the earlier files.
- **Prevalence:** UNKNOWN; I know of no real `wesley` build that does this. CI uses a fresh temporary directory.
- **Related:** the binary is never tied to the revision. `cli.ts` checks the checkout's `HEAD` only (SOURCE).

### M-F-7. Two empty modules are a match

- **Status:** CONFIRMED. **Basis:** EXECUTED, SOURCE. **Severity:** LOW.
- **Where:** `typescript/parity/syntax.ts:114-130` and `run.ts:38-39`. No statement count or length is required.
- **Evidence:** `compare-probe.out.jsonl`, cases `both-empty` and `both-whitespace`: `match`. `run-probe.out.jsonl`, scenario `empty-outputs`: both ports succeed with empty text, 4 pairs compared, 0 non-empty, `ok: true`.
- **Impact:** if both emitters exit 0 and print nothing, the case is counted in parity. Acceptance criterion 2 names empty outputs.
- **Real-run observation (EXECUTED):** four fixtures lower to `"types": []` (`nested_response_operation`, `all_products`, `orders_by_user`, `rename_symbol`). Their `models` modules are 41 bytes on each side, the header comment alone (`E/real-run/header-only-files.txt`). So 4 of the 31 `models` matches compared one comment and no declaration. That is a true match, but the CHANGELOG sentence "declarations match … for 31 of the 36" counts them.

### M-F-8. No test guards the exit status or the revision check

- **Status:** CONFIRMED. **Basis:** EXECUTED (mutation calibration). **Severity:** MODERATE.
- **Where:** `typescript/parity/cli.ts:201` (`return ok ? 0 : 1`) and `cli.ts:190-194`. `typescript/test/parity.test.ts:279-327` runs the command only for `--schema`, `--help` and no arguments.
- **Evidence:**
  - Mutant `cli-exit-ignores-summary` (`return ok ? 0 : 0`): `bun test` exit 0, 81 pass. A run of the mutant with `/usr/bin/false` as the binary printed `72 unexpected` and exited 0 (`E/mutants/cli-exit-ignores-summary/`).
  - Mutant `revision-check-removed`: `bun test` exit 0, 81 pass. The mutant ran against a checkout at another revision and did not exit 2 (`E/mutants/revision-check-removed/`).
  - Both mutants would also leave the real run green, because the real run passes.
- **Impact:** if the exit wiring regresses, the `parity` job reports success with unexpected cases, and nothing in the repository turns red. The gate's red path depends on code that no test and no CI step exercises.
- **At the sealed head the wiring is correct (EXECUTED):** see M-A-6.
- **Related criteria:** acceptance criteria 4 and 5 (`TESTING_STANDARDS.md` rule 4, calibration; the CLI is the contract boundary of the gate).

### M-F-9. The real run cannot notice a comparison that is broken towards "match"

- **Status:** CONFIRMED. **Basis:** EXECUTED (mutation calibration). **Severity:** INFORMATIONAL.
- **Evidence:** mutants `compare-always-matches` and `comments-not-compared` both leave the real run at exit 0 with the unchanged summary (`E/mutants/*/real.stdout.txt`). The unit tests fail on both (M-A-8).
- **Meaning:** this is inherent in a check whose expected state is "all match". Protection against a false match rests on the 18 `differentModule` pairs in `parity.test.ts:71-90`. Those pairs do not include the inputs of M-F-1 to M-F-4.

## Attempts

| ID | Hypothesis | Method and input | Oracle | Outcome | Artifact |
| --- | --- | --- | --- | --- | --- |
| M-A-1 | Some pair of modules with different meaning compares equal | `bun E/probes/compare-probe.ts`: 22 pairs through the exported `compareModules`, imported from `HEAD_WT` by absolute path | Run-time value of the transpiled module, parser diagnostics, or type-checker diagnostics; controls `control-different` and `control-same` behaved as required | CONFIRMED_FINDING: M-F-1, M-F-2, M-F-3, M-F-4, M-F-7 | `E/probes/compare-probe.out.jsonl` |
| M-A-2 | Removing commas in every list hides an elided element | Same script: `[, 1]`/`[1]`, `[1,,]`/`[1,]`, `const [, b]`/`const [b]` | Run-time `length` or value differs | NOT_REPRODUCED: all three reported `differs` | same |
| M-A-3 | The run passes with no fixtures, or with a binary that runs nothing | `bun E/probes/run-probe.ts` (exported `runParity`, in-memory ports, committed expectations); real command with `/usr/bin/false` | Pairs counted by the ports | NOT_REPRODUCED for empty listing (`ok false`, 41 unexpected), empty listing with empty expectations (`ok false`), every command refusing (`ok false`); real command exit 1 with 72 unexpected | `E/probes/run-probe.out.jsonl`, `E/cli-probes/false-binary.*` |
| M-A-4 | The run passes with fewer fixtures than the pinned revision has | Clone of `PIN`, 22 unnamed fixtures removed from the index, real command | `git rev-parse HEAD` equals the pin; 25 of 47 listed | CONFIRMED_FINDING: M-F-5 | `E/index-probe/` |
| M-A-5 | Saved files in the work directory can stand in for emitter output | `fake-wesley.sh`, fresh against reused `--work-dir` | The stand-in's log of `emit` calls that wrote nothing | CONFIRMED_FINDING: M-F-6 | `E/stale-probe/` |
| M-A-6 | The command exits 0 when it should not | Real commands from `HEAD_WT`: wrong revision, missing binary, non-repository, `/usr/bin/false`, and the same through `bun run parity` | Exit status documented in `--help`: 0, 1, 2 | NOT_REPRODUCED: wrong revision 2, missing binary 2, non-repository 2, `false` binary 1, `bun run` propagates 1. `--help` next to run arguments exits 0 without running, as is conventional | `E/cli-probes/` |
| M-A-7 | The real run misses a real emitter difference | Mutants `emitter-appends-declaration` (`typescript/src/models.ts`) and `codec-header-comment-changed` (`typescript/src/le-binary.ts`), real run | Expected red: exit 1, `differs` on every compared case of that mode | NOT_REPRODUCED: exit 1 with 31 unexpected (`statement 0 … MoriartyExtra`), and exit 1 with 22 unexpected (`comment 2 … codec v1`). The counts equal the compared cases per mode | `E/mutants/emitter-appends-declaration/`, `E/mutants/codec-header-comment-changed/` |
| M-A-8 | The tests pass with a broken comparison | Mutants `compare-always-matches`, `comments-not-compared`; `bun test` | Expected red: the `reports …` tests fail | NOT_REPRODUCED: 21 failures and 3 failures, all in the named `reports …` tests and the two run tests that use a drifting fixture | `E/mutants/compare-always-matches/`, `E/mutants/comments-not-compared/` |
| M-A-9 | The tests pass with broken exit or identity wiring | Mutants `cli-exit-ignores-summary`, `revision-check-removed`; `bun test` and a failing run | Expected red: some test fails | CONFIRMED_FINDING: M-F-8 | `E/mutants/cli-exit-ignores-summary/`, `E/mutants/revision-check-removed/` |
| M-A-10 | An expectations entry can hide a difference between two modules | SOURCE: `parity-expectations.json` schema, `judge.ts:74-139` | Schema allows only `outcome: external-refuses` with an exact message; duplicates and overlap with `notLowered` are refused; a stale entry yields `unexpected` | NOT_REPRODUCED by source reading and by the existing tests. Limits below | none |
| M-A-11 | A built-in banner with arbitrary text is ignored | `compare-probe` case `wrong-banner` | Text differs | Ignored as the README discloses (Table 1 last row). The pattern `syntax.ts:18` accepts any text between the rules; no finding | `E/probes/compare-probe.out.jsonl` |

_Table 2. Attempts. Negative outcomes hold only for the stated method and inputs._

Limits of M-A-10: a recorded refusal removes the comparison for that fixture and mode. That is 19 of the 72 lowered cases at the pin, and it is disclosed. The message of a `not-lowered` fixture is never compared (`run.ts:28-32`), so a fixture in `notLowered` counts as parity whatever the reason both commands failed. The `/usr/bin/false` run shows `parity: 22` from a binary that ran nothing, although that run failed overall.

## Mutant records

| Name | File changed | Patch SHA-256 | `bun test` | Run |
| --- | --- | --- | --- | --- |
| `compare-always-matches` | `typescript/parity/syntax.ts` | `d6fb9cc981e0197cd521fdc3e740b81e094ab48e492ed1d0fc9291b194a425de` | exit 1, 21 fail | real: exit 0 |
| `comments-not-compared` | `typescript/parity/syntax.ts` | `6aa3a1be392eb82f0f8ea47ab6b06fd5ea821e3348d48f8d2a5f02bac55a6799` | exit 1, 3 fail | real: exit 0 |
| `cli-exit-ignores-summary` | `typescript/parity/cli.ts` | `aba7fcdd796bdc113f43537130b2809bd3e035a35591284d096813ccc91aea07` | exit 0, 81 pass | `false` binary: exit 0 with 72 unexpected |
| `revision-check-removed` | `typescript/parity/cli.ts` | `cbd9add27ba466a93f5c1547b319cf836ee888697b7d2eca313a971991d16718` | exit 0, 81 pass | wrong revision: ran, exit 1 |
| `emitter-appends-declaration` | `typescript/src/models.ts` | `d763f15855bfbe8e1c3e94f68ada47bb8d400a2733f9cf312fcca69f83cfd7c9` | not run | real: exit 1, 31 unexpected |
| `codec-header-comment-changed` | `typescript/src/le-binary.ts` | `5bb1fddd8401dd550f1d6b477a4bc590289803d71dac22b9502a326074b3a1b1` | not run | real: exit 1, 22 unexpected |

_Table 3. Mutants, all based on `97043b040d3ec6a6228c0238c5fe9fdb56129d86`. Each patch is `E/mutants/<name>/<name>.patch`._

Retained worktrees (uncommitted edits, not removed), all under `<tmp>/`:

- `bs-wts-18-moriarty-compare-always-matches`
- `bs-wts-18-moriarty-comments-not-compared`
- `bs-wts-18-moriarty-cli-exit-ignores-summary`
- `bs-wts-18-moriarty-revision-check-removed`
- `bs-wts-18-moriarty-emitter-appends-declaration`
- `bs-wts-18-moriarty-codec-header-comment-changed`

## Stateful coverage matrix

| Row | Status | Attempts | Asserted property | Outcome | Untested |
| --- | --- | --- | --- | --- | --- |
| Polling or retry loops | INAPPLICABLE | none | The change has no loop that retries or polls | N/A | N/A |
| Saved positive evidence | EXERCISED | M-A-5 | Output read from the work directory was written by this run | Fails: M-F-6 | A real `wesley` build that exits 0 without writing |
| Identity, switch or readiness decisions | EXERCISED | M-A-4, M-A-6, M-A-9 | The fixtures and binary compared are those of the pinned revision | `HEAD` mismatch refused (exit 2). Index differing from `HEAD` accepted: M-F-5. Binary identity not checked (SOURCE). The check has no test: M-F-8 | Dirty working-tree fixture content; `GIT_*` environment variables |
| CLI and recovery commands | EXERCISED | M-A-6, M-A-7, M-A-9 | Parser-to-result wiring gives exit 0, 1, 2 as `--help` states, through `bun run` too | Holds at the head; unguarded by tests: M-F-8. The command generates no recovery commands | The job on GitHub's runner |
| Repository conventions | EXERCISED in part | Baseline | `bun test` and `bun run typecheck` pass | 81 pass; typecheck exit 0 | Standards compliance of tests, output and documentation; left to other roles |

_Table 4. Coverage against the stateful code review reference._

The complete program was run in a separate process against the real binary and the real target (baseline, M-A-4, M-A-6, M-A-7).

## Faulty or uninformative probes

- `quoted-proto` in `compare-probe.ts` pairs a quoted key with a shorthand property. That is not the quoted-name spelling under test, so its `differs` result says nothing about that rule. Archived as written.
- `comma-expression-arrow` has an oracle that cannot tell the two modules apart (`typeof` gives `"function"` for both). Its `differs` result is uninformative.
- The first run of `run-probe.ts` labelled one scenario "the 23 that should match". The count is 22. I corrected the label and reran; the saved output is from the rerun.

## Untried vectors

- An independent second comparator over the 53 real matched pairs. I did not verify the real `match` results by any method other than the code under review.
- Generated or fuzzed module pairs; only hand-written pairs were tried.
- Collisions in the shape string from leaf text that contains `) Kind(` (regular expressions, templates, JSDoc). Reasoned about, not executed.
- The `parity` job on GitHub Actions. Its steps were read, not run. Whether the job is a required check is UNKNOWN.
- Fixture path collisions from `replaceAll("/", "__")` (`cli.ts:112`); none exists at the pin.
- A dirty working tree in the Wesley checkout with `HEAD` at the pin.
- Linux behaviour of every probe.
- README and CHANGELOG claims other than the two noted in M-F-5 and M-F-7.
