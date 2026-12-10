# Watson, recall: Repair Menu and Probe Triage for bs-wts-18-r1

Nine repairs would clear the six findings the provisional adjudication holds against READY (F-1, F-2, F-3, F-4, F-6, F-7); five more are batched follow-ups. Every repair here is a proposal with validation PROPOSED: I ran nothing in this phase, and no proposed code or test was compiled or executed.

- Date: 2026-12-09.
- Target: flyingrobots/wesley-typescript pull request 18 at head `97043b040d3ec6a6228c0238c5fe9fdb56129d86`. All `file:line` citations are at that head.
- Phase: recall. My first deposition (`WATSON_FIRST.md`) is unchanged.
- Read for this phase: `PROVISIONAL_ADJUDICATION.md`; `evidence/holmes/HOLMES.md` with `syntax-probes.out` and `zero-statement-matches.out`; `evidence/moriarty/MORIARTY.md` with `probes/compare-probe.out.jsonl`, `probes/run-probe.out.jsonl`, `index-probe/stdout.txt`, `stale-probe/fake-wesley.sh` and the two `cli.ts` mutant patches; `typescript/test/parity.test.ts` lines 1 to 140, 233 to 252 and 279 to 447; `~/.agents/TESTING_STANDARDS.md` (Decisions, rules 1 to 4, 8, 9, 15, calibration traps); the `differs` branch of `typescript/schemas/parity-case.json`; three lookups in `node_modules/typescript/lib/typescript.d.ts`.
- Finding IDs are the front office's global IDs F-1 to F-11. Repair and probe IDs are provisional (W-R-n, W-P-n), written R-n and P-n below.

## Repair Menu

Table 1 is the menu in order: decision necessity and impact first, then yield for the effort. Effort is my estimate for someone who knows the code, including the red and green runs, and assumes no surprise in the real run.

| ID | Findings | Type | Disposition | Scope | Effort |
| --- | --- | --- | --- | --- | --- |
| R-1 | F-1 | CODE, TEST | REQUIRED_REPAIR | THIS_CHANGE | 15 to 30 min |
| R-2 | F-4 (a) | CODE, TEST | REQUIRED_REPAIR | THIS_CHANGE | 20 to 40 min |
| R-3 | F-4 (c) | CODE, DOC, CHANGELOG | REQUIRED_REPAIR | THIS_CHANGE | 45 to 90 min |
| R-4 | F-4 (b) | CODE, TEST, DOC | REQUIRED_REPAIR | THIS_CHANGE | 45 to 90 min |
| R-5 | F-7 | TEST, CODE | REQUIRED_REPAIR | THIS_CHANGE | 1.5 to 3 h |
| R-6 | F-2 | CODE, TEST | REQUIRED_REPAIR | THIS_CHANGE | 30 to 60 min |
| R-7 | F-3 (scanner context) | CODE, TEST | REQUIRED_REPAIR | THIS_CHANGE | 1 to 2 h |
| R-8 | F-3 (comment position) | DOC | REQUIRED_REPAIR | THIS_CHANGE | 10 min |
| R-9 | F-6 | DOC | REQUIRED_REPAIR | THIS_CHANGE | 20 to 30 min |
| R-10 | F-5 | CHANGELOG | FOLLOW_UP | FOLLOW_UP | 10 min |
| R-11 | F-9 | DOC, CHANGELOG | FOLLOW_UP | FOLLOW_UP | 15 min |
| R-12 | F-8 | CODE, TEST, DOC | FOLLOW_UP | FOLLOW_UP | 30 to 60 min |
| R-13 | F-10 | CI, CODE | FOLLOW_UP | FOLLOW_UP | 30 to 60 min |
| R-14 | F-11 | DOC, TEST | FOLLOW_UP | FOLLOW_UP | 20 min |

_Table 1. The Repair Menu. R-1 to R-9 are the path to READY under the provisional adjudication; R-10 to R-14 do not change the decision._

Two rules apply to every code repair below. The repository's own rule is a failing test first (`CONTRIBUTING.md:13`), so each TEST part is committed red before its CODE part. And each acceptance check ends with the real run: `bun run parity` against Wesley `713a6cd0` must still exit 0 with 53 matched pairs, because a stricter comparison that turns the real run red is a new result to be examined, not a completed repair.

### Required repairs

#### R-1. Keep `?.` when treating bracket access as property access

- **Finding:** F-1.
- **Edit (CODE):** `typescript/parity/syntax.ts:41-45`. Add one condition to the bracket-access rule: `node.questionDotToken === undefined`. An optional bracket access then falls through to the general shape and keeps its `?.` token. `questionDotToken` is a public property of `ElementAccessExpression` in the installed `typescript.d.ts`.
- **Edit (TEST):** one row in `differentModule`, `typescript/test/parity.test.ts:71-90`: `["optional bracket access", "statement", "export const id = user.id;", 'export const id = user?.["id"];']`.
- **Audience:** the owner; anyone reading a green `parity` job.
- **Why required:** acceptance criterion 1. The check reports a match for `v.id` against `v?.["id"]`, which behave differently on `undefined` (Moriarty `optional-bracket-access`, Holmes P1), and `README.md:96` says every other token must be identical.
- **Code or wording:** code. The alternative is a Table 1 row saying optional chaining is ignored, which would document a hole in the one property the owner relies on.
- **Dependencies:** none.
- **Acceptance check:** the new row fails at the sealed head with `compareModules(...)` returning `undefined`; after the edit `bun test` passes, and Holmes's `probes/syntax-probes.ts` rows P1 reports a difference while P1b still does.
- **Limit:** `v?.["id"]` against `v?.id` is already reported as a difference (Moriarty M-F-1 note). That is the safe direction and this repair leaves it.

#### R-2. Two empty modules are not a match

- **Finding:** F-4 (a).
- **Edit (CODE):** `typescript/parity/run.ts:38-39`. Before `compareModules`, when both outputs are empty after trimming, return `{ outcome: "differs", detail: "both modules are empty" }`. The `differs` outcome already carries a free-text `detail` (`typescript/schemas/parity-case.json:105-111`), so no schema changes.
- **Edit (TEST):** in "running both emitters over the fixtures" (`parity.test.ts:362`), a test with both ports returning `""` for `plain.graphql` that expects the observed outcome `differs` and a summary with `ok: false`.
- **Audience:** owner, CI maintainer.
- **Why required:** acceptance criterion 2 names empty outputs. Holmes E3 and Moriarty `empty-outputs` show `ok: true` with four pairs compared and none non-empty.
- **Dependencies:** none. At the pin no module is empty: the smallest are the 41-byte header-only modules (Holmes `zero-statement-matches.out`), which stay a match. R-10 covers what those four mean for the counts.
- **Acceptance check:** the new test fails at the sealed head (`match`, `ok: true`) and passes after; Moriarty's `probes/run-probe.ts` scenario `empty-outputs` reports `ok: false`; the real run is unchanged.
- **Not chosen:** requiring at least one statement for a match. It would turn the four operation-document fixtures red at the pin, and whether they belong in the fixture set is the owner's call (Holmes next check 2).

#### R-3. The summary says how many pairs were compared

- **Finding:** F-4 (c).
- **Edit (CODE):** `typescript/parity/judge.ts:160-173` and `typescript/schemas/parity-summary.json`: add two counts to the summary record, `matched` (cases observed as `match` with verdict `parity`) and `notLowered` (cases observed as `not-lowered` with verdict `parity`); `parity` stays as their sum. `typescript/parity/cli.ts:155-158`: print them in the `--human` summary in place of "N in parity".
- **Edit (TEST):** extend "counts each verdict" (`parity.test.ts:237`) and the listing test (`parity.test.ts:418`) with the two counts. With the existing fake ports the expected values are `matched: 3`, `notLowered: 2`.
- **Edit (DOC):** `README.md:78`, replace the summary line of Listing 2 with the line a real run prints after the change. Its expected shape is `47 fixtures, 94 cases: 53 match, 22 not lowered, 9 accepted, 10 known defects, 0 unexpected. Outputs are in <work directory>.`; paste the observed line, not this one. `README.md:98` is rewritten by R-9.
- **Edit (CHANGELOG):** none needed for the numbers; `CHANGELOG.md:10` already gives 36 and 11.
- **Audience:** the owner deciding on flyingrobots/wesley#882; a maintainer reading the job log.
- **Why required:** adverse-consequence rule (b). The reader of "75 in parity" concludes that 75 module pairs were compared; 53 were (Moriarty baseline: 53 `match`, 22 `not-lowered`). The output is what every later run leaves behind, so wording in the README alone does not reach that reader.
- **Code or wording:** code plus the one README line. A README-only repair is cheaper (R-9 already defines the term) but leaves the job log and the summary record as they are.
- **Dependencies:** the summary schema is introduced by this pull request, so it can stay at version 1.0.0; after a merge the same edit would need a new schema version (`CLI_OUTPUT.md`, "Version each message type separately").
- **Acceptance check:** `bun test` passes with the extended expectations after failing on them first; the real run's summary record has `matched: 53`, `notLowered: 22`, `parity: 75`; the README line equals the `--human` output character for character apart from the directory.

#### R-4. A run with fewer fixtures than the pin has does not pass

- **Finding:** F-4 (b).
- **Edit (CODE):** record the fixture count beside the revision: `"fixtures": 47` in `wesley` (`typescript/parity/expectations.json:2-5`), required by `typescript/schemas/parity-expectations.json:14-31` and the `Expectations` type (`judge.ts:28-32`). In `summarize` (`judge.ts:160-173`), `ok` also requires the listed count to equal the recorded count, and the summary record carries `expectedFixtures`. The `--human` summary says so when they differ.
- **Edit (TEST):** a run test whose ports list one fixture fewer than the recorded count, with every remaining case as expected, expecting `ok: false`; and a schema test that an expectations document without the count is refused.
- **Edit (DOC):** `README.md:107`, replace the paragraph with:

  > To compare against a newer Wesley, change `wesley.revision` in the expectations file, run Listing 1 again so that the checkout and the binary are at that revision, and read the output. The check lists every case whose outcome changed and fails if the number of `.graphql` files differs from `wesley.fixtures`. A fixture that used to match and no longer exists appears only as that count, so compare the file lists of the two revisions before you change the number.

- **Audience:** owner, CI maintainer, a contributor moving the pin.
- **Why required:** adverse-consequence rule (b) and criterion 3. Moriarty's index probe exits 0 with `25 fixtures, 50 cases` and nine pairs compared; and `README.md:107` says the check "lists every case whose outcome changed", which is false for a matching fixture that the new revision removes (`judge.ts:142-158` reports only fixtures the expectations name).
- **Code or wording:** code. The wording-only minimum is the last sentence of the replacement paragraph without the count; it makes the README true but leaves a green job that compared fewer pairs, which is the finding.
- **Not sufficient alone:** listing fixtures from the commit (`git ls-tree`) in place of the index (`cli.ts:119`) closes the index case but not the moved-pin case.
- **Dependencies:** R-3 (both edit `summarize` and the summary schema; do them together). The replacement paragraph's claim about the binary is true of Listing 1 (`README.md:65-68` checks out and builds); the check itself still does not verify the binary (R-12).
- **Acceptance check:** the new tests fail first and pass after; Moriarty's reproduction (`MORIARTY.md`, M-F-5 "Reproduce") exits 1; the real run exits 0 with 47 of 47.

#### R-5. Tests that run the command to exit 1, exit 2 on a wrong revision, and the `--human` lines

- **Finding:** F-7.
- **Edit (CODE):** `typescript/parity/cli.ts:28,48-84`: an option `--expectations FILE`, defaulting to the committed file, and a line for it in the help (`cli.ts:19-24`). Without it no hermetic test can get past the revision check, because the expectations path is fixed and a test cannot make a commit with a chosen ID.
- **Edit (TEST):** in "the parity command" (`parity.test.ts:279-327`), each test in its own temporary directory with a Git repository made by the test:
  1. A checkout whose `HEAD` is not the expected revision: exit 2, no stdout, one valid error record whose text names both revisions. Needs no new option.
  2. With `--expectations` naming the temporary repository's `HEAD`, one committed `only.graphql`, and a two-line stand-in for `--wesley-bin` that exits 1: exit 1; stdout is two case records with verdict `unexpected` and one summary with `ok: false`; every stdout line validates against its published schema, with the count asserted.
  3. The same run with `--human`: the two `unexpected` lines and the summary line.
- **Audience:** the owner and any later contributor to `cli.ts`.
- **Why required:** acceptance criterion 5. `TESTING_STANDARDS.md` rule 2 lists exit codes and rendered output as outcomes and rule 1 names the CLI as a contract boundary; `CLI_OUTPUT.md` asks that "real output from every command validates". Moriarty's mutants `cli-exit-ignores-summary` and `revision-check-removed` pass all 81 tests, and the first exits 0 with 72 unexpected cases.
- **Doubles:** the stand-in binary is a stub at a process boundary. The real `wesley` on the passing path is exercised by the `parity` CI job, which is the reason the drift risk is acceptable (`TESTING_STANDARDS.md`, Mocks and doubles).
- **Dependencies:** R-3 and R-4 change the summary record and the expectations schema these tests read; write R-5 after them or adjust.
- **Acceptance check:** apply each of Moriarty's two patches (`evidence/moriarty/mutants/<name>/<name>.patch`, SHA-256 in `MORIARTY.md` Table 3) in a throwaway worktree; `bun test` must fail in test 2 for `cli-exit-ignores-summary` and in test 1 for `revision-check-removed`, with output naming the exit-status or error-record assertion.
- **Not chosen:** moving the exit decision into an exported function and testing that. It would not exercise the wiring the mutants broke.

#### R-6. A module that does not parse is never a match

- **Finding:** F-2.
- **Edit (CODE):** `typescript/parity/syntax.ts:114-117`. Collect syntax diagnostics for each module and, when either has any, return a difference that names the first one. `parseDiagnostics` is not in the public `typescript.d.ts`; `ts.transpileModule(text, { reportDiagnostics: true }).diagnostics` is public and is the oracle Moriarty used. `ModuleDifference.part` (`syntax.ts:7`) gains a value such as `"syntax"`.
- **Edit (TEST):** rows in `differentModule` for a stray `}` after the last declaration and for stray tokens between two declarations, and one test that two identical unparsable modules are reported (Holmes P12).
- **Audience:** owner.
- **Why required:** acceptance criterion 1, and criterion 3 through `syntax.ts:1-3` and `README.md:96`. A module that compiles matches one that does not (Moriarty `stray-closing-brace`, `stray-tokens-between-statements`, `conflict-marker`).
- **Dependencies:** none. Add one sentence to the README after Table 1 so the behaviour is stated: "A module with a syntax error is never the same as anything." It is true only once this repair is in.
- **Acceptance check:** the new rows fail at the sealed head and pass after; Moriarty's three cases report `differs`; the real run is unchanged (if any real output has a syntax error, that is a new finding about an emitter).

#### R-7. Collect comments with parser context

- **Finding:** F-3, the scanner part.
- **Edit (CODE):** `typescript/parity/syntax.ts:83-92`. Replace the raw scan with comment ranges taken from the parsed file: for each token of the tree and the end-of-file token, `ts.getLeadingCommentRanges` and `ts.getTrailingCommentRanges` (both public), without duplicates, in source order.
- **Edit (TEST):** rows in `differentModule` with part `comment`: a comment dropped after a template literal with a substitution, and one dropped after a regular expression containing a backtick.
- **Audience:** owner.
- **Why required:** criterion 3. `README.md:96` says "every other comment must be identical"; after a template literal with a substitution no later comment is compared (Moriarty `comment-after-template`, `comment-after-template-text`, `comment-after-backtick-regex`; Holmes P5).
- **Code or wording:** code. The wording alternative is a sentence saying comments after a template literal are not compared, which describes a scanner accident, not a spelling.
- **Dependencies:** R-8 is decided with this one, because a collection keyed to tokens also makes position available.
- **Acceptance check:** the new rows fail first and pass after; Moriarty's control `comment-without-template` still differs; the existing "section banner comments" pair still matches; the real run is unchanged.

#### R-8. Say that the position of a line comment is not compared

- **Finding:** F-3, the position part.
- **Edit (DOC):** `README.md:96`, replace the caption with:

  > _Table 1. The spellings the check treats as the same. Every other token must be identical and in the same order. Every other comment must be identical and in the same order as the other comments; a JSDoc comment must also sit on the same declaration, but the check does not compare where a `//` or plain `/* */` comment sits._

- **Audience:** owner.
- **Why required:** adverse-consequence rule (b). A reader of "identical, in the same order" expects a comment moved to another declaration to be caught; it is not (Holmes P3, P3b; Moriarty `comment-moved`), and JSDoc is (Holmes P3c).
- **Code or wording:** wording is the minimum and is what I recommend for this change. Comparing position in code is possible once R-7 exists, but I cannot tell without a run whether the two emitters place line comments at the same tokens; the built-in banners and blank lines make that uncertain. Offered separately as optional: carry each comment's following-token index into the comparison, accepted only if the real run stays at 53 matches.
- **Dependencies:** none for the wording. If R-7 changes how JSDoc is seen, recheck the JSDoc clause.
- **Acceptance check:** Holmes's `syntax-probes.ts` rows P3, P3b and P3c still give same, same, differs, which is what the caption then says.

#### R-9. Describe `notLowered`, what can be recorded, and what `unexpected` means

- **Finding:** F-6 (W-F-1, W-F-2, H-F-4).
- **Edit (DOC):** `README.md:98`, replace the paragraph with:

  > A case is in parity when both modules are the same. It is also in parity when Wesley does not lower the schema and its built-in emitter refuses it as well, but only for a fixture listed under `notLowered` in `typescript/parity/expectations.json`; the reason for the refusal is not compared. Every other outcome is `unexpected` and fails the check. The file can record one more outcome, `external-refuses`, where the built-in emitter writes a module and this target does not: it is recorded with the exact message as one of the two kinds in Table 2. A difference in tokens, or a refusal by the built-in emitter alone, cannot be recorded. Fix the emitter, or, for a new difference in spelling only, add it to the comparison in `typescript/parity/syntax.ts` and to Table 1.

  Add a third row to Table 2 (`README.md:100-103`): `` `notLowered` | A fixture Wesley does not lower | A listed fixture lowers, or an unlisted fixture does not ``, and change the caption's "two kinds" to "three".
- **Audience:** a contributor moving the pin or changing an emitter; a maintainer reading a red job.
- **Why required:** criterion 3 and rule (b). `README.md:98` says an unlowered schema is in parity; the code requires it to be listed (`judge.ts:135-138`; Holmes `c4h-bin-false-human.out` line 1). The same paragraph implies any outcome can be recorded; only `external-refuses` can (`typescript/schemas/parity-expectations.json:76-78`).
- **Claims checked against source:** "does not lower … and its built-in emitter refuses" is `run.ts:27-32`; "reason is not compared" is `run.ts:31` and `judge.ts:103-107`; `external-refuses` covers both `run.ts:29-31` and `run.ts:37`, and in both the built-in emitter succeeded and this target produced nothing; the Table 2 row is `parity.test.ts:201-216`.
- **Dependencies:** R-3 for the summary wording. No code.
- **Acceptance check:** read the paragraph against `judge.ts:117-139` and `run.ts:21-45`; every outcome in `judge.ts:10-16` except `missing` is accounted for.

### Batched follow-ups

These do not prevent READY. Each can be included with the required repairs if the owner authorizes it, and several touch lines the required repairs already edit.

#### R-10. Say what nine of the 53 matches compared

- **Finding:** F-5. **Type:** CHANGELOG. **Disposition:** FOLLOW_UP (see Disagreements).
- **Edit:** `CHANGELOG.md:10`, after "and its codecs for 22.", add: "Four of the 36 are GraphQL operation documents that lower to no types: for each, both declaration modules are the header comment alone. For those four and for `schemas/directives.graphql`, both codec modules are the fixed runtime prelude."
- **Source of the claims:** Holmes H-F-3 (`zero-statement-matches.out`, `ir-type-counts.out`); Moriarty M-F-7 confirms the four declaration cases.
- **Acceptance check:** the five paths and byte counts in Holmes's files.

#### R-11. Make Table 1's rows as wide as the code

- **Finding:** F-9. **Type:** DOC, CHANGELOG.
- **Edit:** `README.md:90`: "A `;`, a `,` or nothing after a member of an interface or inline object type | A `;` after every member". `README.md:92`: drop "in codec modules". `README.md:94`: "A bare `//` line and a `// ─── kind Name ───` banner, anywhere in the module | Neither comment". `CHANGELOG.md:11-12`: drop "in codec modules" and "in the header comment".
- **Limit:** whether quoted names occur in declaration modules at the pin was not established; the row describes what the check ignores, not what the emitters print.

#### R-12. Do not read a built-in output this run did not write; say the binary is not verified

- **Finding:** F-8. **Type:** CODE, TEST, DOC.
- **Edit:** `cli.ts:134-137`: remove `built-in.<mode>.ts` before calling `wesley emit`, so an emitter that exits 0 without writing gives the `ENOENT` error of a fresh directory. Help line `cli.ts:22`: add "The binary is not checked; build it from that checkout."
- **Acceptance check:** Moriarty's stale-probe reproduction with a reused `--work-dir` exits 2, as the fresh one does. A maintained test would need R-5's `--expectations`.

#### R-13. Keep a red job's outputs and stop labelling a Wesley failure as this target's refusal

- **Finding:** F-10. **Type:** CI, CODE.
- **Edit:** `checks.yml:79`: pass `--work-dir` and upload that directory as an artifact when the step fails. `run.ts:29-31`: give the case where Wesley produced no IR but the built-in emitter wrote a module its own outcome name, with schema and expectations changes to match.
- **Limit:** the upload action must be pinned by commit like the others in the file; I did not choose one.

#### R-14. Small wording and test points

- **Finding:** F-11. **Type:** DOC, TEST.
- **Edit:** `README.md:102`: "The changelog lists each kind; add a line there when you add an `accepted` entry." Move the sentence of `README.md:71` about the checkout above Listing 1 (`DOCUMENTATION_STANDARDS.md:100`) and name `jq` as a prerequisite. Replace the unchecked cast at `parity.test.ts:254` with a validated value.

## Probe Triage

Table 2 gives each material probe a destination. A destination is a proposal: none of these is a maintained or validated test yet.

| ID | Probe (origin) | Contract | Disposition | Proposed location | Remaining before it is a validated test |
| --- | --- | --- | --- | --- | --- |
| P-1 | `optional-bracket-access` (Moriarty `compare-probe.ts`); P1, P1b (Holmes `syntax-probes.ts`) | Optional chaining is not an ignored spelling | MINIMIZE_THEN_PROMOTE | One row in `differentModule`, `parity.test.ts:71-90` | Commit red at the head, green after R-1. Oracle is independent: the two modules behave differently on `undefined` |
| P-2 | `stray-closing-brace`, `stray-tokens-between-statements`, `conflict-marker` (Moriarty); P12 (Holmes) | A module with a syntax error is not a match | MINIMIZE_THEN_PROMOTE | Two rows in `differentModule` and one test for two identical unparsable modules | Red first; needs R-6's new `part` value. Keep one stray-token case and the brace case; the conflict marker adds nothing over them |
| P-3 | `comment-after-template`, `comment-after-template-text`, `comment-after-backtick-regex`, control `comment-without-template` (Moriarty); P5, P5b (Holmes) | Every comment is compared | MINIMIZE_THEN_PROMOTE | Two rows in `differentModule` with part `comment` | Red first, green after R-7. The control is already covered by "a dropped comment that is not a banner" (`parity.test.ts:88`) |
| P-4 | `comment-moved` (Moriarty); P3, P3b (Holmes) | Position of a line comment | ARCHIVE under R-8's wording | none | If the optional position comparison is taken instead, promote one row and calibrate it. A test asserting that a moved comment matches would only pin the gap |
| P-5 | P3c, JSDoc moved to another member (Holmes) | A JSDoc comment is compared on its declaration | MINIMIZE_THEN_PROMOTE | One row in `differentModule` with part `statement` | It passes at the head, so calibrate by mutation (drop JSDoc children from the shape) and record the red output. R-8's caption relies on it |
| P-6 | `both-empty`, scenario `empty-outputs` (Moriarty); E1, E3 (Holmes) | Empty outputs do not pass | MINIMIZE_THEN_PROMOTE | One test in "running both emitters over the fixtures", `parity.test.ts:362` | Red first, green after R-2 |
| P-7 | Scenario `only-named-fixtures` (Moriarty `run-probe.ts`) | A run with fewer fixtures than recorded fails | MINIMIZE_THEN_PROMOTE | One test in the same block, with in-memory ports | Needs R-4's recorded count; red first |
| P-8 | Index probe: real command on a clone with 22 fixtures removed from the index (Moriarty) | Same contract as P-7, end to end | ARCHIVE | none | Needs a clone of the pinned Wesley and its binary, so it is not hermetic (`TESTING_STANDARDS.md` rule 8). It is the acceptance check for R-4 |
| P-9 | `wrong-revision` (Moriarty), `c1` (Holmes) | A checkout at another revision exits 2 and names both | MINIMIZE_THEN_PROMOTE | "the parity command", `parity.test.ts:279` | Rebuild with a temporary repository; calibrate with the `revision-check-removed` patch |
| P-10 | `false-binary`, `bun-run-false` (Moriarty); `c4`, `c4h` (Holmes) | Unexpected cases exit 1; real output validates; `--human` lines | MINIMIZE_THEN_PROMOTE | "the parity command" | Needs R-5's `--expectations` and a stand-in script; calibrate with the `cli-exit-ignores-summary` patch. The originals depend on the pinned checkout |
| P-11 | `not-a-repo`, `missing-binary` (Moriarty); `c2`, `c3`, `c7` (Holmes) | Setup failures exit 2 with one error record | MINIMIZE_THEN_PROMOTE for the non-repository and unknown-argument cases; ARCHIVE the missing-binary case | "the parity command" | The first two are hermetic today. Calibrate by breaking the handler at `cli.ts:204-210`. The missing-binary case is reachable only past the revision check, so it folds into P-10 or stays archived |
| P-12 | Mutants `cli-exit-ignores-summary`, `revision-check-removed` (Moriarty) | Calibration for P-9 and P-10 | ARCHIVE, kept by name and patch SHA-256 | none | They are the red demonstrations for R-5, not tests. No gate on a mutation score (`TESTING_STANDARDS.md` rule 15) |
| P-13 | Mutants `compare-always-matches`, `comments-not-compared`, `emitter-appends-declaration`, `codec-header-comment-changed` (Moriarty) | Existing tests and the real run detect a broken comparison or emitter | ARCHIVE | none | Evidence that the existing guards work. Nothing to promote |
| P-14 | `array-hole`, `array-trailing-hole`, `destructuring-hole` (Moriarty); P4, P7, P8, P10, P11 (Holmes) | Dropping commas and bars hides no other token | MINIMIZE_THEN_PROMOTE for one array-hole row and P7 (intersection against a union of one); ARCHIVE the rest | Two rows in `differentModule` | Both pass at the head; calibrate each by mutation of the rule it guards (`syntax.ts:37-39`, `61-64`). One-line rows, low upkeep |
| P-15 | Stale-directory probe with `fake-wesley.sh` (Moriarty); `c5`, `c6a`, `c6b` with `wesley-emit-noop.sh` (Holmes) | Outputs read were written by this run | ARCHIVE | none now | Becomes R-12's acceptance check. The script holds absolute paths into the case directory and would be rewritten for any test |
| P-16 | `tokens.ts` and the per-pair token diff of the 53 matched pairs (Holmes) | The real matches differ only in Table 1 token classes | ARCHIVE, script kept | none | A second comparator independent of `syntax.ts`, but it compares token multisets, ignores comments and needs the real binary. Worth rerunning by hand when the pin moves before flyingrobots/wesley#882; not worth maintaining as a suite |
| P-17 | Real runs, the four Wesley subcommands by hand, `tsc-builtin-ecommerce`, `zero-statement-matches`, `ir-type-counts` (Holmes); baseline and `header-only-files` (Moriarty) | The README and CHANGELOG counts | ARCHIVE | none | Evidence for claims. The built-in codec was type-checked for one of nine custom-scalar fixtures |
| P-18 | `numeric-spelling`, `jsdoc-tag-text`, `wrong-banner`, `both-whitespace`, `shebang`, P6, P9 (both) | Various | ARCHIVE | none | Each shows documented or harmless behaviour; P6 and P9 are the evidence for R-11 |
| P-19 | `quoted-proto`, `comma-expression-arrow`, the first `run-probe.ts` label (Moriarty, self-reported faulty) | none established | ARCHIVE with Moriarty's corrections | none | `quoted-proto` did not test the quoted-name rule; `comma-expression-arrow` has an oracle that cannot tell the modules apart; the label was corrected from 23 to 22 and rerun. None supports a finding |

_Table 2. Probe dispositions. Every promoted row is a one-line table entry or a short test in the existing file; nothing needs a new suite._

## Disagreements with the provisional adjudication

1. **F-3 is two repairs with different minimums.** The scanner-context part makes `README.md:96` false and needs code (R-7). The position part does not make the sentence false, as Moriarty notes; it is required on the reader's wrong expectation and a caption change resolves it (R-8). Treating F-3 as one code repair would ask for a position comparison whose effect on the real run nobody has measured.
2. **F-5 has the same reader and the same wrong conclusion as F-4 (c), so the split between FOLLOW_UP and REQUIRED_REPAIR is uneven.** Both overstate how much generated code was compared; F-4 (c) by 22 cases in the output, F-5 by nine cases in the changelog. I have left F-5 as FOLLOW_UP because its counts are literally true and criterion 3 is met, but R-10 is one sentence on a line this change wrote, and I would include it.
3. **F-4 (b) violates criterion 3 as well as criterion 2.** `README.md:107` says the check "lists every case whose outcome changed"; a removed fixture that matched is not listed. The adjudication cites only the owner's reading of green. This does not change the disposition; it changes what R-4's wording must cover.
4. **F-2 at LOW with REQUIRED_REPAIR holds.** It passes the adverse-consequence rule through criterion 1, not through severity. No disagreement; noted because LOW and required can look inconsistent.
5. **F-10 loses one point from W-F-6.** The README gives a red job's reader no definition of `unexpected` and no next step. R-9's paragraph supplies both, so that part is resolved in this change even though F-10 stays a follow-up.

I have no disagreement with the severities of F-1, F-4, F-6 and F-7, or with the provisional decision.

## Limits

- Nothing was executed in this phase. Every acceptance check is a proposal; every effort figure is an estimate.
- The proposed code is described, not written or compiled. Three points rest on the installed TypeScript typings only: `questionDotToken` exists on `ElementAccessExpression`, `parseDiagnostics` is absent from the public declarations, and the comment-range functions are public. That `ts.transpileModule` reports the syntax errors of R-6's cases rests on Moriarty's use of it as an oracle.
- R-7 and the optional half of R-8 could change the real run's result. I cannot tell from reading whether they do.
- Replacement wording was checked against the source at the sealed head. Sentences that describe behaviour after a repair (R-3's summary line, R-4's paragraph, R-6's sentence) are true only once that repair is in, and the summary line must be pasted from a real run.
- The repairs change counts the pull request body states (`bun test` 81 pass, the summary line). The body would need the new figures from real runs; I have not made that a repair record because the acceptance criteria name the README and the changelog, not the body.
- R-5 adds a command-line option. If the owner prefers no new option, I know of no hermetic way to test the exit-1 path of the command, and F-7 would then need a different repair than the one proposed.
- I did not open the mutant worktrees, the saved work directories, or Holmes's `tokens/` outputs; the triage rests on the two testimonies and the probe summaries listed at the top.
