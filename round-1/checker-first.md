# Decision check: case bs-wts-18-r1

Recommendation: **revise and recheck**. The draft decision, CHANGES_REQUIRED, holds. The path to READY does not: it leaves out one finding that breaks two recorded acceptance criteria (F-9), and it requires one code repair that no recorded acceptance obligation supports (the code part of R-4). One reassurance in RUL-6 does not follow from the evidence it cites, though new evidence from this check supports its conclusion. Nothing here moves the decision to READY, BLOCKED or INVESTIGATION_REQUIRED.

- Written 2026-12-09 (local time) by the decision checker.
- Draft checked: `case-draft/CASE_FILE.md`, SHA-256 `8e6716c8e3ecce32bd5cd4888808373d1b510450c82bfd6d42231f724f8fde9d`, rendered from `case.json`, SHA-256 `a3962fd487b66982274e818d567666e664f34766cedcbf4adc93b3f3b03cb7f0`.
- Target: flyingrobots/wesley-typescript pull request 18, head `97043b040d3ec6a6228c0238c5fe9fdb56129d86`. The sealed worktree was at that head and clean before and after my runs. The pinned Wesley checkout was at `713a6cd0eee2cf7679d3d77de7baad80008f1822` and clean.
- Paths below that start with `evidence/` are relative to the case directory `bs-wts-18`. My own files are in `evidence/checker/`.

## Reviewer basis and prior exposure

- **Basis:** FRESH_AGENT. I ran in a new agent context commissioned for this check.
- **Prior exposure:** none before the packet. I took no part in the investigation or the reconciliation and did not write the change.
- **Author overlap:** none known. I am the same model as the investigators (`claude-fable-5-2`), so a shared blind spot is possible; separate contexts are not statistical independence.
- **Read:** the packet; the draft case; `PROVISIONAL_ADJUDICATION.md`; `HOLMES.md`, `MORIARTY.md`, `WATSON_FIRST.md`, `WATSON_REPAIRS.md` in full; the saved probe scripts and outputs named below; at the sealed head `typescript/parity/{syntax,run,judge,cli}.ts` in full, `README.md:55-115`, `CHANGELOG.md:1-25`, `.github/workflows/checks.yml:50-79`, `typescript/test/parity.test.ts:60-95` and `233-330`, part of both parity JSON schemas; `~/.agents/TESTING_STANDARDS.md` (Coverage, rules 1 to 4 and 8), `CLI_OUTPUT.md:30`, `TYPESCRIPT.md:11`, `DOCUMENTATION_STANDARDS.md:96-100,130-135`; the pull request body through `evidence/holmes/pr-18.json`.
- **Not read:** the pull request's comments; the issue text; the rest of the test file; the five output schemas line by line; the mutant worktrees.
- **Controls:** bun 1.4.5 on macOS, separate directories only, no network sandbox. Three read-only `gh` calls (pull request state, branch protection, rulesets). No file outside `evidence/checker/` was written by me. `frozen-testimony.sha256` matches the three first testimonies; it does not list `WATSON_REPAIRS.md` (SHA-256 `f84da247…19ed` when I read it).

## What I ran

| Command (working directory) | Result | Saved in `evidence/checker/` |
| --- | --- | --- |
| `bun ../moriarty/probes/compare-probe.ts` (checker directory) | exit 0; output identical to Moriarty's saved output | `compare-probe.rerun.jsonl` |
| `bun ../moriarty/probes/run-probe.ts` | exit 0; identical | `run-probe.rerun.jsonl` |
| `bun ../holmes/probes/syntax-probes.ts` | exit 0; identical | `syntax-probes.rerun.out` |
| `bun run parity --wesley-repo <pin> --wesley-bin <pin>/target/release/wesley --work-dir evidence/checker/real-run-work` (sealed worktree) | exit 0; 95 lines; `fixtures 47, cases 94, parity 75, accepted 9, defects 10, unexpected 0, ok true` | `real-run.stdout.jsonl`, `real-run.exit.txt` |
| `bun test` (sealed worktree) | exit 0; 81 pass, 0 fail | `bun-test.stderr.txt` |
| `bun repair-claims-probe.ts` (mine) | exit 0 | `repair-claims-probe.ts`, `repair-claims-probe.out` |
| `bun comment-position-probe.ts` (mine) | exit 0 | `comment-position-probe.ts`, `comment-position-probe.out` |
| `grep`, `jq`, `wc`, `shasum` over the saved evidence | see the results below | not saved; each is one line and reproducible |

_Table 1. Commands run in this check. My two probes test claims inside proposed repairs and two prevalence statements; they implement and validate no repair._

## Findings

| ID | Result | Evidence reopened and reasoning |
| --- | --- | --- |
| F-1 | HOLDS | `syntax.ts:41-47` returns a plain property access for any string element access and never reads `questionDotToken`. Rerun: Moriarty `optional-bracket-access` is `match` while the run-time oracle gives `throws TypeError` against `undefined`; Holmes P1 is SAME, control P1b differs. Consequence meets rule (a): acceptance criterion 1, and `README.md:96`. MODERATE follows: a bounded false match that changes codec behaviour. Prevalence checked: `grep -F '?.'` finds 0 emitted files in Holmes's and Moriarty's work directories. |
| F-2 | HOLDS | `syntax.ts:114-117` builds statements from `createSourceFile` and reads no diagnostics. Rerun: `stray-closing-brace`, `stray-tokens-between-statements`, `conflict-marker` are `match` with 1, 2 and 3 syntax errors on one side; Holmes P12 is SAME. Rule (a): criterion 1. LOW with REQUIRED_REPAIR is consistent, as Watson noted. The prevalence line "Not seen at the pin" had no cited evidence; my probe supplies it: 0 of the 125 emitted files in Holmes's run have a syntax diagnostic. |
| F-3 | HOLDS | Scanner part: `syntax.ts:83-92`; rerun gives `match` for `comment-after-template`, `comment-after-template-text`, `comment-after-backtick-regex`, and Holmes P5 is SAME, with controls differing. This makes `README.md:96` false (rule (a), criterion 3). Position part: `syntax.ts:118-129`; `comment-moved`, P3, P3b are SAME, P3c differs. Prevalence: 0 files contain a backtick. The draft says comment positions in real outputs were not checked; my probe checked them: in all 53 matched pairs, no file on either side has a non-banner comment at or after its first statement, so the position part is not triggered at the pin either. |
| F-4 | **FAILS in part (b)**; (a) and (c) hold | (a) `run.ts:38-39`, `judge.ts:172`; rerun `empty-outputs` gives `ok: true` with 0 non-empty pairs, Holmes E3 the same. Criterion 2 names empty outputs: rule (a). (c) Both saved runs and mine have 53 `match` and 22 `not-lowered` cases with verdict `parity`; `parity-summary.json` has no field that separates them. No criterion is broken (`README.md:98` defines parity that way), so (c) rests on rule (b) alone; the draft should say so. (b) The mechanism is real: `evidence/moriarty/index-probe` shows exit 0, `25 fixtures, 50 cases`, 9 `external.*.ts` files, with the clone's `HEAD` at the pin. But its required status is not supported as recorded. See "F-4 (b) in detail" below. |
| F-5 | HOLDS | 4 `models` pairs are 41 bytes on both sides; 5 built-in codec modules are 2066 bytes (`wc -c` over Holmes's work directory). The counts in `CHANGELOG.md:10` are true as counts, so criterion 3 is met and FOLLOW_UP stands. |
| F-6 | HOLDS | `README.md:98` against `judge.ts:135-138`; `evidence/holmes/cli-probes/c4h-bin-false-human.out` line 1 is `unexpected … not-lowered expected match`. `parity-expectations.json:76-78` fixes `outcome` to `external-refuses`. Rule (a): criterion 3. |
| F-7 | HOLDS | `parity.test.ts:279-327` starts the command only with `--schema`, `--help` and no arguments. Both mutant patches match the digests in Moriarty's Table 3 (`aba7fcdd…`, `cbd9add2…`); saved results: `bun test` exit 0, 81 pass under each; the first exits 0 with `72 unexpected`. Rule (a): criterion 5 through `CLI_OUTPUT.md:30` ("Assert that real output from every command validates, line by line") and `TESTING_STANDARDS.md` rule 2 (exit codes are outcomes). The citation of rule 4 does not fit: rule 4 is about calibrating tests that exist. MODERATE is a judgment the rulings state openly (RUL-1); it does not affect the decision. |
| F-8 | HOLDS as FOLLOW_UP | `cli.ts:134-137,188-194`. No criterion is broken and CI is unaffected. It overlaps F-4 (b): see below. |
| F-9 | **FAILS** | The draft records "Impact: None identified", INFORMATIONAL, FOLLOW_UP, decision relevance "None". The same finding's evidence shows the check reporting a match for differences the README does not list: Holmes P6 (a bare `//` anywhere) and P9 (`,` against `;` between members) are SAME, and Moriarty `wrong-banner` (a banner with any text) is `match`, all confirmed by rerun. That is a breach of acceptance criterion 1 as written, and `README.md:83` ("ignores only the spellings in Table 1") is false of the code, which is criterion 3. F-6 is REQUIRED_REPAIR on the same criterion. New evidence: the bare `//` line is on line 3 of the header in all 36 built-in codec modules and nowhere else, so `README.md:94` ("before each codec section"), as all three investigators read it, is also false of the real run; `CHANGELOG.md:12` ("in the header comment") is the true one. |
| F-10 | HOLDS | `cli.ts:157,186`, `run.ts:29-31`, `checks.yml:79`. No criterion is broken; `README.md:73` is true. |
| F-11 | UNRESOLVED | One of its items is a breach of a recorded criterion: `parity.test.ts:254` has `as Record<string, unknown>` with no validation, against `TYPESCRIPT.md:11` ("No unchecked `as` casts"), and criterion 5 says the code follows that standard. The draft gives the finding decision relevance "None" without a ruling on that item. The other items are wording points and hold as FOLLOW_UP. |

_Table 2. Results for the findings. "Rule (a)" and "rule (b)" are the first two clauses of the adverse-consequence rule in the records._

### F-4 (b) in detail

Three points, each from the draft's own text or from the evidence.

1. **Criterion 2 is not broken by (b).** With the committed expectations a passing run must see all 25 named fixtures, and 9 of those are compared in `models` mode. Rerun `only-named-fixtures`: 9 pairs compared, `ok: true`. Zero compared pairs with `ok: true` needs a different expectations file (`only-unlowered-and-defect-fixtures`). The draft's decision relevance agrees: it cites criterion 2 for empty outputs and criterion 3 for `README.md:107`.
2. **The only executed trigger is the one F-8 calls hypothetical.** F-8 (LOW, FOLLOW_UP) says the identity check does not cover "the index", and its repair R-12 says "list fixtures from the commit". F-4 (b) (MODERATE, REQUIRED_REPAIR) rests on the index differing from `HEAD`. The draft holds one trigger at two severities and two dispositions. RUL-2 sets F-4 at MODERATE "on the executed missing-fixture evidence", which is this trigger.
3. **The other trigger is not a wrong result.** When a later pinned revision drops fixtures, the check still runs over every tracked `.graphql` file, which is what `README.md:60` says it does, and the summary prints the fixture count.

What remains of (b) as an acceptance obligation is the sentence at `README.md:107`: a matching fixture that the new revision removes is not listed (`judge.ts:142-158` reports only named fixtures). That is a wording repair.

## Rulings and reassurances

| ID | Result | Evidence and reasoning |
| --- | --- | --- |
| RUL-1 | HOLDS | Severity by impact if triggered; both ratings are recorded. |
| RUL-2 | UNRESOLVED | MODERATE is tied to the missing-fixture evidence, which F-8 rates LOW. MODERATE may still stand on (a) (Holmes) and (c) (Watson); the ruling needs to say which. |
| RUL-3 | HOLDS | `README.md:96` says "in the same order", which a moved comment satisfies. |
| RUL-4 | HOLDS | Saved results: `compare-always-matches` and `comments-not-compared` leave the real run at exit 0 and fail 21 and 3 tests. |
| RUL-5 | HOLDS, with a precision erratum | `evidence/front-office/red-commit-bun-test.out`: exit 1, 0 pass, 59 fail. 56 failures are `error: not implemented`; 3 are `expect(received).toThrow(expected)`. "The failures are the stubs' throws" is true of 56 directly. |
| RUL-6 | **FAILS in one sentence**; the rest holds | Holds: the counts (two saved runs and mine agree: 31 and 22 matches, 11 and 11 not lowered, 9 accepted, 10 defects); the token histogram has only the six Table 1 classes; the CI log shows the checkout of `713a6cd0…`, the command at line 634, 94 case lines and the same summary; mutant and exit-status results match the saved files. Fails: "No output at the pin contains `?.` or a backtick, so F-1 to F-3 are not triggered today." That evidence covers F-1 and the scanner part of F-3 only. It says nothing about F-2 (syntax errors) or the position part of F-3, and the draft's own coverage limits say comment positions were not checked. My probes now support the conclusion for both (0 of 125 files with a syntax diagnostic; 0 files with a non-banner comment after the first statement). Two scope notes: the CI job ran on the merge commit `5f11cab` of this head into the base, on its passing path only; and "every count in the pull request body" does not cover the body's `cargo` rows or its three mutants (Holmes H-C-21 stays UNRESOLVED). |
| RUL-7 | HOLDS | See F-5. |
| "Not triggered in CI today" (F-4, F-8) | HOLDS | `checks.yml:57-79`: fresh checkout at the revision from the expectations file, fresh build, no `--work-dir`. |
| CI statement (criterion 4) | HOLDS within its scope | Source (`cli.ts:201,204-210`), the job log, and `bun run parity` returning 1 locally (`evidence/moriarty/cli-probes/bun-run-false.exit.txt`). A red run of the job was not observed. The draft's coverage limits say so. |
| Coverage limits | HOLDS | Rechecked two: `gh api …/branches/main/protection` returns 404 "Branch not protected" and `…/rulesets` returns `[]`; `gh pr view` shows `isDraft: true` at this head. |

_Table 3. Results for the rulings and material reassurances._

## Repairs and the new claims in them

| ID | Result | Evidence and reasoning |
| --- | --- | --- |
| R-1 | HOLDS | My probe: `questionDotToken` is present on `v?.["id"]` and absent on `v["id"]`. The edit removes the false match without a new claim. |
| R-2 | HOLDS, with an erratum | The draft says "both empty" and a test with "the empty string". `compareModules("", "\n\n")` is also SAME (my probe; Moriarty `both-whitespace`). Watson's text says "after trimming"; the case should too. A header-only pair still matches after R-2; that is F-5 and should be stated beside R-2 so the repair is not read as a floor on content. |
| R-3 | HOLDS | 53 and 22 are the observed values. `parity-summary.json` has `additionalProperties: false`, so the schema edit the repair names is needed. |
| R-4 | **FAILS as scoped** | See F-4 (b). The DOC part answers a recorded criterion. The CODE and TEST parts do not, so R-4 as a whole is not part of a minimal path. The edit also says "the fixture set differs" while its example and acceptance check use a count, which does not notice one fixture swapped for another. |
| R-5 | HOLDS | Patches and digests verified. Test 1 needs no new option (`cli.ts:188-194` runs before any emitter). A stand-in binary that exits 1 gives two `unexpected` cases and `ok: false` by `run.ts:27-32` and `judge.ts:135-138`. |
| R-6 | HOLDS | My probe: `ts.transpileModule(…, { reportDiagnostics: true })` reports 1, 2 and 3 errors for the stray brace, stray tokens and Holmes P12, and 0 for a valid control. 0 of 125 real outputs have a diagnostic, so "the real run is unchanged" is supported for Holmes's saved outputs. |
| R-7 | HOLDS | My probe, one reading of the proposal (leading and trailing comment ranges of every token): it finds the comments the scanner loses in all three cases, and gives the same list as the head's scanner for all 125 real outputs (579 comments). This is a prototype in my directory, not a validated repair. |
| R-8 | HOLDS, with an erratum | "JSDoc is positioned" is true where the parser attaches the comment: P3c and my probe (a JSDoc moved between two top-level declarations differs). A `/** */` comment moved inside a union type is SAME. Watson's wording, "must also sit on the same declaration", is accurate; the case's shorter "(JSDoc is positioned)" is broader than the code. |
| R-9 | HOLDS, with an erratum | The draft says "the only recordable difference is a refusal by this target". `external-refuses` is also the outcome when Wesley produces no IR and the built-in emitter succeeds (`run.ts:29-31`); this target never ran. Watson's wording, "the built-in emitter writes a module and this target does not", is true of both. |
| R-10 | HOLDS | The five paths and both byte counts verified. |
| R-11 | Scope FAILS with F-9 | The edit is right; it belongs in this change. Watson's version also drops "in the header comment" from `CHANGELOG.md:12`; that phrase is true of the real run and can stay. |
| R-12 | HOLDS | It already carries "list fixtures from the commit", the repair for F-4 (b)'s executed trigger. |
| R-13, R-14 | HOLDS | R-14 carries the cast named under F-11. |

_Table 4. Results for the repairs. Every repair remains PROPOSED._

## Probe dispositions

P-1 to P-19: HOLDS for all. I checked each against the gates in the records.

- Promotions P-1, P-2, P-3, P-6, P-7, P-9, P-10, P-11 name oracles that do not come from the implementation (run-time value, syntax diagnostics, type diagnostics, exit status in `--help`). Each is PROPOSED and needs a red run first; none is claimed validated.
- P-5 and P-14 pass at the head, so they need mutation calibration before they count as tests. The draft lists them as PROPOSED, which is right; P-5's entry should say so, since R-8's wording leans on it.
- P-4, P-8, P-12, P-13, P-15 to P-18 are archives with reasons that match the evidence. P-19 archives the faulty probes without using them.
- One label fault not yet recorded: `run-probe.ts` scenario `only-named-fixtures` says "the 24 fixtures the expectations name"; the run lists 25 (`"fixtures":25`). The result is unaffected. It belongs with P-19's note.
- No probe destination is decision-critical. The acceptance checks of the required repairs use the archived probes as replays, which is a correct use.

## Coverage matrix

HOLDS in substance. Every row's status matches the testimony, and the complete program ran in a separate process against the real binary (three investigator runs, the CI log, and mine).

Two form gaps against the stateful review reference: the rows carry no attempt IDs (M-A-4, M-A-5, M-A-6, M-A-9, H-A-1 to H-A-5), and they omit the untested cases the testimony lists (a dirty working tree, `GIT_*` variables, the job on GitHub's runner on a failing run). Moriarty's untried shape-string collision is also absent from the coverage limits. None covers a material invariant with a feasible runnable check left undone, so none blocks the decision.

## The decision

- **Exact draft decision:** `Decision: CHANGES_REQUIRED.` Path to READY: F-1, F-2, F-3, F-4, F-6, F-7. Batched follow-ups: F-5, F-8, F-9, F-10, F-11.
- **Decision value: HOLDS.** No finding is CRITICAL or HIGH, and I found none understated to that level. No decision-critical evidence is missing or in conflict, so INVESTIGATION_REQUIRED does not apply. F-1, F-2, F-3, F-4 (a), F-6 and F-7 are confirmed and each breaks a recorded criterion.
- **Path to READY: FAILS as the exact minimal set.**
  - It omits F-9. After R-1 to R-9, `README.md:83` and Table 1 are still false of the code, and the check still reports a match for three differences the README does not list.
  - It includes the CODE and TEST parts of R-4, which answer no recorded criterion.
  - It is silent on the cast in F-11.

## Incomplete checks and their decision relevance

- I did not rerun the six mutants or the index, stale-directory and CLI probes; I read their saved patches, exit files and outputs. Relevant to F-7 and F-4 (b), where the saved files are consistent with the source. Not decision-critical.
- I did not run the workflow or see a red `parity` job. Recorded as a limit in the draft.
- R-2, R-3, R-4, R-5 and R-9 were checked by source reading only. R-6 and R-7 were probed, not implemented in the target.
- I read the documentation and Markdown standards only at the cited lines, so I did not recheck Holmes's statement that the README has no form defect.
- My probes ran on macOS only.

## Proposed errata

1. **F-9:** severity LOW, disposition REQUIRED_REPAIR, decision relevance "acceptance criteria 1 and 3", impact "a reader takes `only` as the bound on what a match can hide". Add the evidence that the bare `//` line is in the header of all 36 built-in codec modules. Move R-11 to REQUIRED_REPAIR, THIS_CHANGE, and add F-9 to the path to READY. Or record a ruling that says why criteria 1 and 3 are met without it.
2. **F-4 and R-4:** split R-4. Keep the `README.md:107` wording as REQUIRED_REPAIR (criterion 3). Move the recorded fixture count to FOLLOW_UP, or keep it required with an explicit rule (b) basis and then remove "the index" from F-8 and "list fixtures from the commit" from R-12 so the trigger is held once. State that (c) rests on rule (b). Replace "the fixture set differs" with "the number of fixtures differs" if a count is what is checked.
3. **RUL-2:** restate the basis of MODERATE without the index trigger, or lower it.
4. **RUL-6:** replace the sentence with: "No output at the pin contains `?.` or a backtick, none has a syntax diagnostic, and no non-banner comment sits after the first statement of any matched module (`evidence/checker/repair-claims-probe.out`, `comment-position-probe.out`), so F-1 to F-3 are not triggered today." Say that the CI job ran on the merge commit of this head and only on its passing path, and that the pull request body's `cargo` rows and three mutants were not reproduced.
5. **F-11:** rule on `parity.test.ts:254` against criterion 5: required (a one-line test edit) or accepted with a stated basis.
6. **R-2:** "empty after trimming"; note that header-only modules still match.
7. **R-8:** "a JSDoc comment attached to a declaration or member is positioned".
8. **R-9:** "the only recordable outcome is `external-refuses`: the built-in emitter writes a module and this target does not".
9. **F-7:** drop the citation of `TESTING_STANDARDS.md` rule 4, or say it applies to the tests R-5 adds.
10. **F-2, F-3 and coverage limit 1:** add the checker's prevalence evidence; the limit "positions and comments in real outputs were not independently compared" narrows to "positions of tokens".
11. **RUL-5:** "56 of the 59 failures are the stubs' `not implemented` throws; 3 are `toThrow` assertions".
12. **P-19:** add the `only-named-fixtures` label (24 should be 25). **P-5:** note that it needs mutation calibration.
13. **Coverage matrix:** add attempt IDs and the untested cases; add the shape-string collision to the coverage limits.

Errata 1 and 2 change the path to READY, so the revised case needs a recheck of F-4, F-9, R-4, R-11 and the path. The rest are wording.
