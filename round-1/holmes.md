# Holmes testimony: bs-wts-18-r1

Verification of pull request flyingrobots/wesley-typescript#18 at head `97043b040d3ec6a6228c0238c5fe9fdb56129d86`, base `08d5c9b9d84d860a94dc2da15ef0a4817f6ca59b`. Written 2026-12-09T22:20-08:00 by a fresh-context investigator (Claude, model `claude-fable-5-2`) who did not write the change. This is testimony for the front office, not a decision.

## Summary of what the evidence establishes

The real check runs and its reported numbers reproduce: 47 fixtures, 94 cases, 75 in parity, 9 accepted, 10 known defects, 0 unexpected, exit 0, in both output modes. `bun test` (81 pass) and `bun run typecheck` pass. Every count in the README and CHANGELOG reproduces. The CI job runs the same command against the pinned revision and its log on this head shows the same summary.

Three things do not hold as stated. First, the comparison reports "same" for some module pairs that differ outside the README's Table 1 (H-F-1). Second, a run passes when both emitters produce empty modules, and in the real run 4 fixtures are GraphQL operation documents for which the declarations case compares a 41-byte header comment and nothing else (H-F-2, H-F-3). Third, the README says an unlowered schema is in parity, while the code requires it to be listed in `notLowered` (H-F-4). None of the false-match shapes in H-F-1 occurs in the outputs of the real run; an independent token diff of all 53 matched cases found only differences that Table 1 lists.

## Basis

### What I read

All at the sealed head, in the worktree `<tmp>/bs-wts-18-head`. Blob IDs are in `blob-ids.out`.

| Read in full | Blob |
| --- | --- |
| `typescript/parity/cli.ts` | `af216e589a00365c5df8caeef5597c5ef367fdba` |
| `typescript/parity/judge.ts` | `11fff1ff54be87be9333d58bc55f8a13569eb275` |
| `typescript/parity/run.ts` | `e06c08e70adca0ea08cd8f6cd00a01cdc940876c` |
| `typescript/parity/syntax.ts` | `cee42fb0961c9c08a468482d4b434d23e38fd9f1` |
| `typescript/parity/expectations.json` | `a19be907af68408fd866ec76dbaaf1d08ef743eb` |
| `typescript/test/parity.test.ts` | `b990be829f3dcc92e70d67b2d9f3cf7b8c97c4bb` |
| `.github/workflows/checks.yml` | `c57db9e2ca8a7a7b5ce1a234efd46e2a66c45751` |
| `README.md` | `93bf18323835465174b4abc1cd3ca769d61dbde0` |
| `CHANGELOG.md` | `c932108616c041a5fb3c1b68e8daee22335da772` |
| `package.json`, `CONTRIBUTING.md`, `tsconfig.json` | see `blob-ids.out` |

_Table 1. Files read in full. Line citations below are `path:line` at the sealed head._

I also read `typescript/schemas/parity-expectations.json` through a `jq` projection (required keys, `additionalProperties`, the `differences` item schema), the five standards the header lists (`TESTING_STANDARDS.md`, `TYPESCRIPT.md`, `CLI_OUTPUT.md`, `DOCUMENTATION_STANDARDS.md`, `MARKDOWN.md`), the issue text (`issue-1084.json`) and the pull request body and check rollup (`pr-18.json`). I did not read the pull request's comments or any sibling evidence directory. The other five `parity-*.json` schemas were not read line by line.

### What I ran

All commands ran from the head worktree with bun 1.4.5 on macOS. No network sandbox; the only network use was three read-only `gh` calls. Outputs are in this directory.

| Command | Result | Saved output |
| --- | --- | --- |
| `git rev-parse HEAD` in the head worktree and in the pinned checkout | `97043b04…` and `713a6cd0eee2cf7679d3d77de7baad80008f1822`; both `git status --short` empty before and after | (in this report) |
| `bun test` | exit 0, 81 pass, 0 fail, 5 files | `bun-test.out` |
| `bun test typescript/test/parity.test.ts` | exit 0, 63 pass | `bun-test-parity.out` |
| `bun run typecheck` | exit 0 | `typecheck.out` |
| `bun run parity -- --wesley-repo … --wesley-bin … --work-dir work-json` | exit 0, 95 lines | `parity.json.out`, `work-json/` |
| same with `--human`, `--work-dir work-human` | exit 0, 20 lines | `parity.human.out`, `work-human/` |
| `bun run parity -- --help` and `--help --human` | exit 0 | `help.json.out`, `help.human.out` |
| `bun probes/syntax-probes.ts` | 18 probe rows | `syntax-probes.out` |
| `bun probes/tokens.ts …`, then `diff` per matched pair | 53 matched cases | `tokens.out`, `tokens/`, `token-diff.out`, `token-diff-histogram.out`, `zero-statement-matches.out` |
| The four Wesley subcommands by hand for each of the 47 fixtures | 36 all-zero, 11 refused | `manual-exits.tsv`, `manual/` |
| Eight CLI probes (`c1` to `c7`) | see H-A-1 to H-A-6 | `cli-probes/` |
| `tsc --noEmit --strict` on the built-in ecommerce codec | exit 2, 30 × TS2304 | `tsc-builtin-ecommerce.out` |
| This target's CLI with `--le-binary` on the ecommerce IR | exit 1, `No LE-binary codec is defined for UUID` | `external-ecommerce-le.err` |
| `gh run view 48484862123 --job 148941117576 --log` | 94 case lines, one summary | `ci-parity-job.log` |

_Table 2. Commands run in this case. SHA-256 of the main outputs and probe scripts is in `sha256.out`._

### What I already knew

Nothing about this pull request beyond the packet. I knew the general behavior of the TypeScript compiler API (`getChildren`, the scanner) and checked each relied-on behavior by probe.

## Claims

| ID | Proposition and source | Assessment | Basis | Evidence and limits |
| --- | --- | --- | --- | --- |
| H-C-1 | At the pinned revision the check reports 47 fixtures, 94 cases, 75 in parity, 9 accepted, 10 known defects, 0 unexpected (`README.md:78`) | SUPPORTED | EXECUTED | `parity.json.out` last line; `parity.human.out` last line; both exit 0 |
| H-C-2 | Listing 2 shows two of 19 case lines and the summary (`README.md:76-81`) | SUPPORTED | EXECUTED | `parity.human.out` has 19 case lines plus the summary; both quoted lines appear verbatim |
| H-C-3 | With `--human` one line per case not in parity, then a summary; without it one JSON record per case and a summary record (`README.md:73`) | SUPPORTED | EXECUTED, SOURCE | 94 + 1 records in `parity.json.out`; `cli.ts:153-168,196-200` |
| H-C-4 | 36 of 47 `.graphql` files lower to IR; the other 11 are refused by Wesley (`CHANGELOG.md:10`) | SUPPORTED | EXECUTED | `manual-exits.tsv`: `schema lower` exits 0 for 36 and 2 for 11; the 11 are exactly `expectations.json:6-18`; both `emit` commands also exit 2 for all 11 |
| H-C-5 | Declarations match for 31 of the 36, codecs for 22 (`CHANGELOG.md:10`) | SUPPORTED as a count; see H-F-3 for what 4 and 5 of them compared | EXECUTED | `parity.json.out`: 31 `models` and 22 `le-binary` records with `observed.outcome` `match` |
| H-C-6 | Custom-scalar refusal is 9 of the 36 fixtures; this target exits 1 with `No LE-binary codec is defined for <scalar>` (`CHANGELOG.md:13`) | SUPPORTED | EXECUTED | 9 `accepted` records; `external-ecommerce-le.err`, exit 1 |
| H-C-7 | The built-in module calls `_enc<scalar>`/`_dec<scalar>` without defining them and does not type-check (`CHANGELOG.md:13`) | SUPPORTED for the one fixture checked (ecommerce, `UUID`) | EXECUTED | 14 uses, no definition, 30 × TS2304 in `tsc-builtin-ecommerce.out`. The other 8 fixtures were not type-checked |
| H-C-8 | The `schemaDirectives` defect affects 5 of the 36 fixtures in both modes (`CHANGELOG.md:14`) | SUPPORTED | EXECUTED | 10 `defect` records; `schemaDirectives` occurs in exactly those 5 `work-json/*/ir.json` files |
| H-C-9 | The check ignores only the spellings in Table 1; every other token and comment must be identical, in the same order (`README.md:83,96`; `syntax.ts:1-3`) | REFUTED | EXECUTED | H-F-1; `syntax-probes.out` rows P1, P3, P3b, P5, P9, P12 |
| H-C-10 | In the real run, the matched modules differ only by Table 1 spellings | SUPPORTED at the level of token multisets per case | EXECUTED | `token-diff-histogram.out`: the only differing raw tokens over all 53 matched pairs are identifier↔string literal (3867), `.`↔`[ ]` (1289), `( )` (1093), `,` (198), `;` (44), `\|` (34). Limit: `diff` shows which tokens differ, not that each sits in a Table 1 position; comments were not included in this diff |
| H-C-11 | The check fails when no case ran (`judge.ts:172`; test `parity.test.ts:248-250`) | SUPPORTED for zero records; REFUTED for the acceptance criterion's "empty outputs" | SOURCE, EXECUTED | H-F-2; `syntax-probes.out` row E3 |
| H-C-12 | An `accepted` or `defect` entry fails the check when it stops happening or its message changes (`README.md:100-105`) | SUPPORTED | SOURCE, EXECUTED | `judge.ts:103-115,124-134`; tests `parity.test.ts:176-189` pass |
| H-C-13 | A case is in parity when Wesley refuses to lower the schema (`README.md:98`) | REFUTED as written | SOURCE, EXECUTED | H-F-4; `judge.ts:135-138`; `cli-probes/c4h-bin-false-human.out` line 1 |
| H-C-14 | Exit status 0, 1, 2 as the help states (`cli.ts:23`) | SUPPORTED | EXECUTED | exit 0: real runs; exit 1: `c4-bin-false`; exit 2: `c1`, `c2`, `c3`, `c7`, each with one valid-looking error record on stderr |
| H-C-15 | The checkout must be at the revision the expectations name (`cli.ts:22,188-194`) | SUPPORTED for `HEAD`; see H-F-6 for what it does not cover | EXECUTED, SOURCE | `cli-probes/c1-wrong-revision.err` |
| H-C-16 | The `parity` job runs the comparison against the pinned revision and fails when it fails (`checks.yml:50-79`) | SUPPORTED | SOURCE, EXECUTED (exit propagation through `bun run`), REPORTED (the CI run) | `checks.yml:60-67` takes the ref from `expectations.json`; `cli.ts:190` refuses any other `HEAD`; `c4-bin-false.exit` shows `bun run parity` returning 1; `ci-parity-job.log` shows the checkout of `713a6cd0…`, 94 case lines and the same summary; `pr-18.json` rollup: `parity` SUCCESS on this head. I did not run the workflow |
| H-C-17 | CI's argument form without `--` reaches the script (`checks.yml:79`) | SUPPORTED | EXECUTED, REPORTED | CLI probes used that form; `ci-parity-job.log:634` |
| H-C-18 | Both emitters' outputs stay in the work directory (`README.md:73`) | SUPPORTED | EXECUTED | `work-json/` has 47 directories with `built-in.*.ts`, `external.*.ts`, `ir.json`, `operations.json` |
| H-C-19 | `bun test` 81 pass; `bun run typecheck` passes (pull request body) | SUPPORTED | EXECUTED | `bun-test.out`, `typecheck.out` |
| H-C-20 | Tests were written first: red commit `be0e164`, green `97043b0` (pull request body; `CONTRIBUTING.md:13`) | UNRESOLVED | SOURCE | `pr-commits.out` shows the order and that `be0e164` adds `parity.test.ts` (392 lines) before the implementation. I did not run the suite at `be0e164`, and 55 test lines arrived with the green commit, which the body discloses for the command-line tests |
| H-C-21 | Three mutants were each caught (pull request body) | UNRESOLVED | REPORTED | Not reproduced; I ran no mutants |
| H-C-22 | To compare against a newer Wesley, change `wesley.revision` and run; it lists every case whose outcome changed (`README.md:107`) | SUPPORTED by source only | SOURCE | New fixtures default to expecting `match` (`judge.ts:135-138`); vanished ones become `missing` (`judge.ts:142-158`). Not executed against another revision |

_Table 3. Claims assessed. "REFUTED" refers to the proposition as worded, not to the real run's result._

## Findings

### H-F-1. The comparison reports "same" for differences Table 1 does not list

- **Related:** H-C-9; acceptance criterion 1; `README.md:83,96`.
- **Status:** CONFIRMED. **Basis:** EXECUTED (direct calls to the head's `compareModules`), SOURCE.
- **Evidence:** `syntax-probes.out`, script `probes/syntax-probes.ts`. Each row has a control that is reported as different.

| Probe | Built-in side | External side | Result | Cause |
| --- | --- | --- | --- | --- |
| P1 | `v.id` | `v?.["id"]` | same | `syntax.ts:41-47` rewrites every string element access to a plain property access and drops the `?.` token |
| P3, P3b | a `//` comment before declaration or member A | the same comment before B | same | `syntax.ts:83-92,118-130` compare comments as one separate list, so position relative to tokens is not checked. JSDoc is positioned (control P3c differs) |
| P5 | `` `${x}'`; // first `` | `` `${x}'`; // second `` | same | `syntax.ts:85-90` scans without parser context; after a template tail the quote opens a string that swallows the comment |
| P6 | a bare `//` line anywhere | absent | same | `syntax.ts:18,119`; Table 1 lists it only "before each codec section" |
| P9 | `{ a: string, b: string }` | `{ a: string; b: string; }` | same | `syntax.ts:50-54` drops the separator after every member, not only the last. No semantic effect |
| P12 | `export interface {{{` | identical text | same | `syntax.ts:115-116` never looks at parse diagnostics |

_Table 4. Pairs the check treats as the same. P1 changes runtime behavior; P3 and P5 change or move documentation; P6, P9 and P12 are broader than the README states._

- **Impact:** an emitter change that introduces one of these shapes → the owner and the `parity` job see `match` → a real difference is accepted as parity, which is the wrong signal before removing the built-in emitters (flyingrobots/wesley#882).
- **Severity:** MODERATE. The impairment is bounded to specific syntax shapes, and P1 is the only one that changes generated behavior.
- **Prevalence:** none in the real run. `token-diff-histogram.out` shows no `?.` token on either side, and no output file under `work-json/` contains a backtick. Comment positions in the real outputs were not checked independently.
- **Origin:** INTRODUCED. **Intentionality:** UNKNOWN. **Disclosure:** UNDISCLOSED to README and CHANGELOG readers; the README states the opposite.
- **Disposition:** REQUIRED_REPAIR, because it contradicts acceptance criterion 1 and a README sentence. Either the code or the sentence can change.
- **Decision relevance:** question (1), "can it report a match when the outputs differ".
- **Next check:** after a repair, rerun `probes/syntax-probes.ts`; P1, P3, P3b and P5 should report a difference.

### H-F-2. A run passes when both emitters produce empty modules

- **Related:** H-C-11; acceptance criterion 2 ("empty outputs").
- **Status:** CONFIRMED. **Basis:** EXECUTED (the head's `runParity` with in-memory ports), SOURCE.
- **Evidence:** `syntax-probes.out` rows E1 and E3: `compareModules("", "")` is the same, and a run of two fixtures whose emitters both return `""` yields `"parity":4,"unexpected":0,"ok":true`. `summarize` only requires `records.length > 0` (`judge.ts:172`); nothing checks that a matched module has a statement (`run.ts:38-39`, `syntax.ts:114-131`).
- **Impact:** both emitters emit nothing with exit 0 (a shared regression, or an input with nothing to emit) → the case is `match` and the run exits 0 → a reader takes "in parity" as "the same generated code".
- **Severity:** MODERATE. **Prevalence:** the fully empty form was not observed in the real run; a near-empty form was (H-F-3).
- **Origin:** INTRODUCED. **Intentionality:** UNKNOWN. **Disclosure:** UNDISCLOSED.
- **Disposition:** REQUIRED_REPAIR against acceptance criterion 2 as recorded; the front office may judge that criterion met by the zero-case guard alone.
- **Decision relevance:** question (1), "or when it compared nothing".
- **Next check:** decide whether a `match` needs at least one statement derived from the schema, or whether such fixtures are excluded or labelled.

### H-F-3. Four of the 31 declaration matches and five of the 22 codec matches compare no schema-derived code

- **Related:** H-C-5; `CHANGELOG.md:10`; `README.md:60,78`; issue acceptance ("every existing TypeScript emitter fixture").
- **Status:** CONFIRMED. **Basis:** EXECUTED.
- **Evidence:** `zero-statement-matches.out` and `tokens.out`. Four tracked `.graphql` files are operation documents, not schemas (`example/ops/all_products.graphql` begins `query AllProducts {`): `crates/wesley-core/tests/fixtures/nested_response_operation.graphql`, `example/ops/all_products.graphql`, `example/ops/orders_by_user.graphql`, `test/fixtures/operation-artifacts/rename_symbol.graphql`. Their IR has 0 types (`ir-type-counts.out`). For each, both `models` modules are the 41-byte line `/* @generated by Wesley. Do not edit. */` with 0 statements. Their `le-binary` modules are the fixed 2066-byte, 9-statement runtime prelude; `schemas/directives.graphql` also yields only that prelude in `le-binary`.
- **Impact:** a reader of "declarations match for 31 of the 36" and "75 in parity" → counts 4 declaration cases and 5 codec cases as evidence of matching generated code → the evidence is 27 and 17 cases with schema-derived content.
- **Severity:** LOW. The counts are literally true and the matches are correct; the documents overstate what was compared.
- **Prevalence:** 9 of 53 matched cases at the pinned revision.
- **Origin:** INTRODUCED. **Intentionality:** UNKNOWN. **Disclosure:** UNDISCLOSED in README, CHANGELOG and the pull request body.
- **Disposition:** FOLLOW_UP, or a one-sentence CHANGELOG correction in this change.
- **Decision relevance:** question (2); it also qualifies how much the owner can rest on the count before flyingrobots/wesley#882.

### H-F-4. The README says an unlowered schema is in parity; the code requires it to be listed

- **Related:** H-C-13; `README.md:98,100-105`.
- **Status:** CONFIRMED. **Basis:** SOURCE, EXECUTED.
- **Evidence:** `judge.ts:135-138` expects `not-lowered` only for fixtures in `notLowered`; for any other fixture `not-lowered` is `unexpected` (test `parity.test.ts:201-204`; `cli-probes/c4h-bin-false-human.out` line 1: `unexpected … not-lowered … expected match`). `README.md:98` says "A case is in parity when both modules are the same, or when Wesley refuses to lower the schema", and that every other outcome must be "one of the two kinds in Table 2". `notLowered` is a third recorded kind the section never names.
- **Second part:** `not-lowered` is observed whenever the inputs fail and the built-in command fails, for any reason, and no message is recorded for it (`run.ts:27-32`, `expectations.json:6-18`). With `/usr/bin/false` as the binary the 11 listed fixtures still count as 22 cases in parity (`cli-probes/c4-bin-false.out` last line); the run fails only because of the other 72.
- **Impact:** a contributor who adds or meets a new invalid fixture upstream → the check fails with `unexpected` → the README tells them that outcome is parity and gives no instruction to add it to `notLowered`.
- **Severity:** LOW. **Prevalence:** every revision bump that adds a schema Wesley refuses.
- **Origin:** INTRODUCED. **Intentionality:** UNKNOWN. **Disclosure:** UNDISCLOSED.
- **Disposition:** REQUIRED_REPAIR as documentation (a README claim that is false of the code, acceptance criterion 3); the edit is one sentence.
- **Decision relevance:** question (2).

### H-F-5. No test executes the host adapter, the revision check, the human output or the exit-1 path

- **Related:** acceptance criterion 5; `TESTING_STANDARDS.md` (Coverage; rule 4); `CLI_OUTPUT.md` ("Validate in tests").
- **Status:** CONFIRMED. **Basis:** SOURCE.
- **Evidence:** the only tests that start the command pass `--schema`, `--help` or no arguments (`parity.test.ts:301-321`), so they stop at `cli.ts:172-184`. Nothing in the suite reaches `processPorts` (`cli.ts:107-151`), `humanLine` (`cli.ts:153-168`), the revision check (`cli.ts:188-194`) or the `ok ? 0 : 1` exit (`cli.ts:195-201`). Case and summary records are validated against their schemas only from in-memory ports (`parity.test.ts:437-446`), not from the command's real output. The CI `parity` job exercises this code end to end, but only on the passing JSON path.
- **Impact:** a change that drops the revision check, breaks the fixture listing or returns 0 on `unexpected` → `bun test` stays green; only the passing path of the CI job runs that code.
- **Severity:** LOW. I exercised these paths by hand and they behave as documented (H-A-1 to H-A-4).
- **Origin:** INTRODUCED. **Intentionality:** UNKNOWN. **Disclosure:** partly DISCLOSED (the pull request body says the command-line tests were not written red first).
- **Disposition:** FOLLOW_UP.
- **Decision relevance:** question (3), as a limit on what guards the gate itself.

### H-F-6. The revision check covers the checkout's `HEAD`, not the binary or a modified tree

- **Related:** H-C-15; `cli.ts:22`.
- **Status:** CONFIRMED by source; not executed. **Basis:** SOURCE.
- **Evidence:** `cli.ts:188-194` compares `git rev-parse HEAD` only. `--wesley-bin` may be any binary. Fixtures are listed with `git ls-files` (`cli.ts:119`) and then read from the working tree (`cli.ts:124`), so a locally edited fixture is used unnoticed.
- **Impact:** a local run with a stale binary or edited fixtures → results labelled with the pinned revision. CI builds the binary from the fresh checkout (`checks.yml:62-73`), so CI is not affected.
- **Severity:** LOW. **Origin:** INTRODUCED. **Disclosure:** UNDISCLOSED. **Disposition:** FOLLOW_UP.

### H-F-7. Small standards and wording points

- **Status:** CONFIRMED. **Basis:** SOURCE, EXECUTED. **Severity:** INFORMATIONAL. **Disposition:** FOLLOW_UP.
- `parity.test.ts:254` uses an unchecked `as Record<string, unknown>` cast, and `parity.test.ts:294-295` types `JSON.parse` output by annotation; `TYPESCRIPT.md` allows a cast only after runtime validation.
- `README.md:92` limits quoted names and bracket access to codec modules; `syntax.ts:41-47,66-74` ignore them in every module. `README.md:94` names the banner `// ─── type Name ───`; the real outputs carry seven kinds (`type`, `enum`, `input`, `interface`, `query`, `mutation`, `subscription`), all matched by `syntax.ts:18`.
- `bun run parity` prints its own `$ bun typescript/parity/cli.ts …` line on stderr before the JSON (`parity.json.err`), so the stderr of the documented and CI invocation is not pure JSON Lines. The line comes from bun, not from the program.
- The `defect` message `data must NOT have additional properties` (`expectations.json:65`) does not name `schemaDirectives`; the entry would keep matching if a different undeclared property replaced it.

## Attempts

| ID | Hypothesis | Method | Outcome | Artifacts |
| --- | --- | --- | --- | --- |
| H-A-1 | A checkout at another revision is accepted | `--wesley-repo ~/git/wesley` (HEAD `4a9b8a91…`, only `rev-parse` ran) | NOT_REPRODUCED: exit 2, error record names both revisions, no stdout | `cli-probes/c1-*` |
| H-A-2 | A missing or non-repository input passes or prints plain text | a non-repository directory; a nonexistent binary | NOT_REPRODUCED: exit 2, one JSON error record each | `cli-probes/c2-*`, `c3-*` |
| H-A-3 | A binary that never runs the emitters passes | `--wesley-bin /usr/bin/false`, JSON and `--human` | NOT_REPRODUCED: exit 1, 72 unexpected, 22 in parity (see H-F-4) | `cli-probes/c4-*`, `c4h-*` |
| H-A-4 | An emitter that exits 0 without writing passes | `probes/wesley-emit-noop.sh` with a fresh work directory | NOT_REPRODUCED: exit 2, `ENOENT` error record | `cli-probes/c5-*` |
| H-A-5 | The same with a reused work directory compares stale built-in files and passes | a real run into `wd-c6`, then the no-op stand-in into `wd-c6` | NOT_REPRODUCED end to end: exit 2 at the first unlowered fixture, which has no stale file. Before that point the run did read stale `built-in.*.ts` files and judged them (`cli.ts:134-137` does not remove the old file). A stand-in that fails on invalid schemas was not tried | `cli-probes/c6a-*`, `c6b-*` |
| H-A-6 | The check passes with matched pairs that differ outside Table 1 in the real corpus | scanner token dump of all 53 matched pairs, `diff` per pair | NOT_REPRODUCED: only Table 1 token classes differ | `tokens/`, `token-diff-histogram.out` |
| H-A-7 | False matches by construction | `probes/syntax-probes.ts` | CONFIRMED_FINDING (H-F-1, H-F-2) | `syntax-probes.out` |

_Table 5. Attempts. A NOT_REPRODUCED row covers only the stated method._

## Stateful review rows

| Row | Status | Notes |
| --- | --- | --- |
| Polling or retry loops | INAPPLICABLE | The change has none |
| Saved positive evidence | EXERCISED in part | H-A-5: stale built-in outputs in a reused work directory are read; no passing run obtained |
| Identity or readiness decisions | EXERCISED | H-A-1, H-A-2 for the revision pin; H-F-6 records what the pin does not cover |
| CLI and recovery commands | EXERCISED | Parser to exit status for help, schema, missing and unknown arguments, exit 0, 1 and 2. The command prints no recovery commands |
| Repository conventions | EXERCISED in part | `bun test`, `bun run typecheck` run. `Refs` with what remains is in the pull request body. Red-first is UNRESOLVED (H-C-20). The repository's Rust hooks and `cargo` checks were not run; the change touches no Rust |

_Table 6. Coverage against the stateful review reference._

## Coverage limits

- No mutants were run. Test calibration (H-C-21) and the red commit (H-C-20) rest on the author's report and commit order.
- The workflow was not executed by me. Its success on this head is REPORTED from the check rollup and the job log; the pinned action SHAs and the Rust 1.100.1 toolchain install were not verified beyond that log.
- H-C-10 compares token multisets, not positions, and excludes comments. Comment positions in real outputs were not independently checked.
- The built-in codec's failure to type-check was run for one of nine custom-scalar fixtures.
- `typescript/schemas/parity-{case,error,help,schema,summary}.json` were not reviewed line by line; I relied on the suite's validation tests and on the records the real run printed.
- The emitters' own correctness, flyingrobots/wesley-typescript#19 and the Rust crates are out of scope and were not examined.
- `DOCUMENTATION_STANDARDS.md` and `MARKDOWN.md` were read and the README section and CHANGELOG entry checked for captions, labelled abridged output, placeholders and one-line paragraphs; I found no form defect worth a finding. I did not check rendered output on GitHub or link targets.
- Handling events: none. No reviewed text attempted to redirect the investigation.

## Next checks

1. Decide whether H-F-1 is repaired in code (keep `?.`, position line comments, treat parse diagnostics as a difference) or by narrowing the README sentence.
2. Decide what a `match` must contain (H-F-2), and whether the four operation documents belong in the fixture set (H-F-3).
3. If test calibration matters to the decision, run one mutant per guard: remove `records.length > 0` (`judge.ts:172`), remove the revision check (`cli.ts:190-194`), and return `"parity"` for `differs` (`judge.ts:138`). By source, the second would survive `bun test`.
