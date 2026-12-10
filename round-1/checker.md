# Decision check: bs-wesley-typescript-pr26-r1-20261210

Plain voice. Written 2026-12-10.

- **Target:** the draft case for flyingrobots/wesley-typescript#26.
- **Head:** 2c10409b82adf2b2e34fa94afe30d5a9cd41589a.
- **Base:** 195c8e28080afb63b20026efb6d798813a27e14a.
- **Draft read:** papers/CASE_FILE.md, case input sha256 f522d925979b8b81a1bfc788e3b5719429fcfc62b2d8d1b746f7f6b44e7c316d.

## Reviewer basis

- **Actual reviewer basis:** FRESH_AGENT. This is a separate subagent context that did not take part in the inquiry.
- **Prior exposure:** none to this PR, this issue or this repository, before this check.
- **Author overlap:** none. I did not write the change, the testimony or the draft case.
- **Exposure during the check:** I read all the testimony before rerunning anything, so my reruns are not blind.

## What I read

- Role packet: packets/checker.md.
- Draft case: papers/CASE_FILE.md, papers/ERRATA.md and case.json.
- Testimony: PROVISIONAL_ADJUDICATION.md, evidence/holmes/HOLMES.md, evidence/watson/WATSON_FIRST.md, evidence/watson/WATSON_REPAIRS.md, evidence/moriarty/MORIARTY.md and evidence/front_office/directive-output-probe.md.
- Evidence directory listings.
- From Moriarty's JUnit files: red-9f67064.junit.xml (failure messages).
- Issue #19: body and its one comment, read with gh. The comment is a CodeRabbit auto-generated "Issue Planner" notice with no content about the bug or its scope.
- PR #26: body, draft state, author, head OID and status-check rollup, read with gh.
- At head:
  - CHANGELOG.md L1-50
  - README.md L1-95
  - typescript/tools/generate-ir.ts (whole)
  - .github/workflows/checks.yml (whole)
  - typescript/test/cli.test.ts L155-186
  - the base..head diff of README, CHANGELOG, expectations.json, ir.schema.json and generated/ir.ts
  - `git grep` results.

## What I ran

All runs used my own detached worktrees.

- **Worktrees:**
  - $TMPDIR/… at 2c10409.
  - $TMPDIR/… at 9f67064.
  - Both were left in place. In the head worktree, `generate:ir` rewrote ir.ts with identical bytes; `git status --porcelain` is empty.
- **Environment:** Bun 1.4.5 on macOS. `bun install --frozen-lockfile` installed ajv 8.20.0, json-schema-to-typescript 16.0.0 and typescript 5.9.3.
- **Isolation:** the worktrees are not sandboxes. The network was used only for gh reads and one `git ls-remote`.

| ID | Where | Command | Result |
| --- | --- | --- | --- |
| K-1 | repo | `git diff --stat 195c8e28 9f67064` | 3 files, tests and fixtures only. `git diff --stat 9f67064 2c10409 -- typescript/test` is empty, so the RED commit's tests are the head's tests. |
| K-2 | checker-red | `bun test typescript/test/cli.test.ts -t schemaDirectives` | exit 1: 0 pass, 2 fail. Test 1 fails at `expect(output.stderr).toBe("")` with `Invalid Wesley IR (version "1.0.0"): data must NOT have additional properties`. Test 2 fails at `toContain("schemaDirectives")` with the same message. This is diagnostic RED for the cause the issue names, not a setup failure. |
| K-3 | checker-head | `bun test` | exit 0: 105 pass, 0 fail, 212 expect() calls, 5 files. |
| K-4 | checker-head | `bun run typecheck` | exit 0, no diagnostics. |
| K-5 | checker-head | `bun run generate:ir`, then `git status --porcelain` | both exit 0. Status is empty, so there is no drift. |
| K-6 | checker-head | `cmp` of wt-wesley-1084/schemas/ir.schema.json with the head's typescript/schemas/ir.schema.json | exit 0, byte-identical. The Wesley checkout HEAD is 713a6cd0eee2cf7679d3d77de7baad80008f1822 with no tracked modifications, and it equals expectations.json `.wesley.revision`. |
| K-7 | checker-head | parity: `--human` against the 713a6cd0 binary, with `--work-dir evidence/checker/parity-head` | exit 0. Summary: `47 fixtures, 94 cases: 62 matched, 22 not lowered, 10 accepted, 0 known defects, 0 unexpected.` There are 10 accepted lines, all le-binary and all #1034, including core-ext Timestamp. No models line appears. Stdout is saved in evidence/checker/parity-head.stdout.txt. |
| K-8 | network | `git ls-remote --tags https://github.com/flyingrobots/wesley.git` | The newest tag is v0.4.0-alpha.2. In the Wesley checkout, `git log -- schemas/ir.schema.json` shows that the newest change is b834065d, the schemaDirectives commit. |
| K-9 | gh read | `gh pr view 26 --json headRefOid,isDraft,state,author,statusCheckRollup,...` | headRefOid is 2c10409b82adf2b2e34fa94afe30d5a9cd41589a, isDraft is true and the author is flyingrobots, so the PR is not external. The rust, typescript and parity checks are COMPLETED SUCCESS in run 48501510444. REPORTED by GitHub. |
| K-10 | head | `git grep -n -F 0.4.0-alpha.2` | 3 hits: CHANGELOG.md L20, CHANGELOG.md L40 and README.md L22. |
| K-11 | head | `git grep -n -e schemaDirectives -e directives -- typescript/src` | Only generated/ir.ts declares schemaDirectives. models.ts L202 emits `operation.directives`. No source reads `schemaDirectives`. |
| K-12 | user's Wesley checkout | `ls` and `git check-ignore -v` on the RU-6 receipt | The receipt exists and is ignored by `.parley-vous/.gitignore`. RU-6 holds. |

I did not run:

- the Rust CI job
- anything on Linux or in a browser bundle
- any new mutants.

Moriarty's and Holmes's mutant and control results are REPORTED. Their patches and JUnit files exist on disk.

## Checks

### 1. Decision obligations

- **Draft path to READY: empty. HOLDS.**
  - Within the examined scope I found no demonstrated disqualifier, no required repair and no unresolved decision-critical question.
- **DoD part 1, a regression test that fails before the fix and passes after it (RU-1): HOLDS.**
  - Basis: EXECUTED by me (K-1, K-2, K-3), which corroborates Holmes X1-X3 and Moriarty M-A-2.
  - The oracle comes from the contract, not from the implementation. Test 1 compares the full run result, with and without `schemaDirectives` (cli.test.ts L172). Test 2 requires a refusal that names the property.
- **DoD part 2, parity passing with the defect entry removed (RU-2): HOLDS.**
  - Basis: EXECUTED by me (K-7).
  - The discrimination controls are REPORTED and were not rerun by me:
    - Holmes X7: the old schema restored gives exit 1, with 10 unexpected.
    - Moriarty M-A-6: the base expectations file gives exit 1, with 10 unexpected.
- **Issue 2b, same declarations and codecs with and without schemaDirectives, and no meaning given (RU-3): HOLDS within finite scope.**
  - Covered inputs:
    - the test fixture, in both modes (K-3)
    - 9 of the 10 formerly defective parity cases, which now match the built-in emitter (K-7)
    - Moriarty's p2/p3 probe, REPORTED.
  - The code basis is K-11: no source reads the property.
  - The case states the finite-fixture limit.
- **Scope In: HOLDS.**
  - The vendored schema is byte-identical to Wesley at the pin (K-6).
  - ir.ts regenerates with no drift (K-5).
  - The defect entry is removed (diff).
- **Scope Out: HOLDS.**
  - Diff stat: no file under typescript/src changed except generated/ir.ts.
- **checks.yml passing (RU-4): HOLDS.**
  - The typescript job steps were run locally: K-3, K-4, K-5.
  - The parity job step was run locally: K-7.
  - All three jobs are SUCCESS at this exact head on GitHub (K-9, REPORTED).
  - No Rust file changed. The Rust job remains REPORTED only, and the coverage matrix says so.
- **Docs and CHANGELOG accurate (RU-5): HOLDS.**
  - The counts in README Listing 2 and the CHANGELOG match K-7: 62 = 36 + 26, 10 accepted, and "two of its 10 case lines". The two lines shown in README L80-82 appear verbatim in K-7.
  - The remaining wording gaps are F-1 and F-5, below. Neither makes a statement false at head.

### 2. Material reassurances

- **"Users of the Bun target need do nothing" (Watson recall, case notes): HOLDS.**
  - The schema diff adds one optional root property. `required` and every other constraint are unchanged (diff read).
- **"No Wesley release carries schemaDirectives" (README L23, F-3): HOLDS as of 2026-12-10 (K-8).**
  - It is mutable, and the README sentence goes stale when Wesley next tags a release. That is already in the case as an F-3/F-5-type limit.
- **"The schema is at the revision the parity check pins" (README L21, CHANGELOG L40): HOLDS at head (K-6).**
  - Nothing enforces it in future. That is F-5, as recorded.
- **"Schema-level directives give no meaning, as the built-in emitters do" (README L24-25): HOLDS within finite scope.**
  - Basis: K-7 matches, plus Moriarty's p2/p3 built-in byte comparison (REPORTED).
- **Case note "this case posts no approval; merge still needs the owner": HOLDS, and it is consistent with the header.**
  - The PR is still a draft (K-9).

### 3. Required repairs and new claims in repair wording

No finding is REQUIRED_REPAIR, so there is no required repair to check. Severity precedence does not apply: there are no CRITICAL or HIGH findings.

I source-checked the FOLLOW_UP repairs in WATSON_REPAIRS.md as new claims:

- **R-1 (F-1): HOLDS.**
  - Its acceptance check says the remaining hits are "README L22 and CHANGELOG L40". That matches K-10 once L20 is changed.
  - Its Effort line repeats Moriarty M-A-9's grep result: "only README L22 ... and this line". That omits CHANGELOG L40, a hit that also exists (K-10). See proposed erratum X-1. No conclusion changes.
- **R-2a (F-5): HOLDS.**
  - `generate:ir` exists (K-5).
  - The banner is a literal string at generate-ir.ts L36 (read).
- **R-2b (F-5): HOLDS with a correction to its placement.**
  - The dependency Watson left unchecked is now checked. In checks.yml the parity job checks Wesley out at `path: wesley` (L62-67), so the comparison would be `cmp typescript/schemas/ir.schema.json wesley/schemas/ir.schema.json`.
  - `$WESLEY_REPO` is not an environment variable in that job.
  - The repair is feasible as described.
- **R-3 (F-2): HOLDS as PROPOSED.**
  - The override is at L15, as cited.
  - The proposed guard adds a check and keeps the override. It invents no guarantee.
- **R-4 (F-6, optional): HOLDS as PROPOSED.**
  - Its "leaves them out of its output" claim is correctly scoped to the inputs tried and to the current source (K-11).

### 4. Finding dispositions (adverse-consequence rule and severity precedence)

| ID | Severity / status / disposition | Check | Evidence |
| --- | --- | --- | --- |
| F-1 | LOW / CONFIRMED / FOLLOW_UP | HOLDS | CHANGELOG L20-21 and L40 read at head. The L20 sentence is literally true because the schema change is additive (diff), and L40 in the same section names the new schema. No recorded criterion is violated and no named audience is misled into a wrong action, so it does not meet REQUIRED_REPAIR. |
| F-2 | INFORMATIONAL / CONFIRMED / FOLLOW_UP | HOLDS | generate-ir.ts L13-15 read. INFORMATIONAL cannot be REQUIRED_REPAIR. Holmes's disposition was ACCEPTED and Moriarty's was FOLLOW_UP; the draft takes FOLLOW_UP, which the rule allows. |
| F-3 | INFORMATIONAL / CONFIRMED / ACCEPTED | HOLDS | Issue #19 section 3 says, in words, that this is "a decision for the owner". Section 6 names the risk. README L20-25 and the PR body disclose it (read). The explicit basis is recorded, and the notes correctly say this is not a reviewer acceptance on the owner's behalf. No user acceptance is required, because the finding is not HIGH. |
| F-4 | INFORMATIONAL / CONFIRMED / ACCEPTED | HOLDS | The expectations.json diff is read. The new entry's message matches the actual output in K-7. The basis is explicit: the DoD wording is satisfied, and the class (#1034) already exists. |
| F-5 | LOW / CONFIRMED / FOLLOW_UP | HOLDS | checks.yml read in full: no step compares the vendored schema with the pinned Wesley schema. The claim is true today (K-6). The consequence is latent: no wrong action at head. |
| F-6 | INFORMATIONAL / WITHDRAWN / ACCEPTED | HOLDS | E-1 corrects the withdrawal basis without erasing the original; the original stays in ERRATA.md and PROVISIONAL_ADJUDICATION.md. One nuance: E-1 calls README L5 "accurate". By the front-office probe, L5 is accurate for operation directives only, because type and field directives are not emitted either. L5 is pre-existing text outside the diff, so this does not reopen F-6. See X-2. |

The draft's reckoning counts are LOW 2 and INFORMATIONAL 4. They match the six recorded findings, including the withdrawn one. The draft neither inflates nor lowers the count.

### 5. Probe dispositions

- **P-7, RETAIN_IN_SPECIALIZED_SUITE (PROPOSED, linked to R-2b): HOLDS.**
  - Its oracle, byte equality with the pinned upstream file, follows from the README's claim and not from the implementation.
  - It is correctly left PROPOSED: no mutation calibration has been done.
  - It is an optional graduation tied to a FOLLOW_UP. The decision does not depend on it.
- **P-9, ARCHIVE (faulty probe, invalid schema): HOLDS.** The p1-mixed.lower.err file exists, and no conclusion is drawn from it.
- **P-1..P-6, P-8 and P-10..P-12, ARCHIVE: HOLDS.**
  - The maintained tests (cli.test.ts L161-183) and the CI parity job already express the contracts.
  - The mutants calibrate them, and they are labelled as calibration, not as historical reproduction.
  - The aggregated row in the case does not repeat the P-12 scope caveat (no `--operations`). E-1 carries that caveat, so nothing is lost.

### 6. The decision

**Draft decision, exact text:** "Decision: READY." The draft's notes add: "READY within the examined scope. Merge still needs the owner: the PR is a draft, the owner chooses under issue #19 section 3 whether to vendor the unreleased Wesley 713a6cd0 schema now (F-3), and this case posts no approval."

The draft's READY holds under the precedence rules:

- **BLOCKED:** no established disqualifier.
- **INVESTIGATION_REQUIRED:** no decision-critical uncertainty. Both DoD parts were reproduced by execution in this check.
- **CHANGES_REQUIRED:** no REQUIRED_REPAIR finding.
- **Severity precedence:** no open CRITICAL or HIGH finding.
- **Coverage:** the limits stay visible in the coverage matrix and notes:
  - one Wesley revision
  - the Rust job REPORTED only
  - Linux and the browser bundle not reproduced.
  None of these is decision-critical for this change, because no Rust or browser-path source changed.
- **Owner's choice under issue section 3:** named in the notes.

## Unresolved items and decision relevance

- **Rust CI job:** REPORTED only. Not decision-critical: no Rust file changed, and GitHub reports SUCCESS at this head.
- **Linux and browser-bundle paths:** not reproduced. Not decision-critical. CI covers Linux (REPORTED), and the browser path imports the same schema file.
- **Discrimination controls:** Holmes X7 and Moriarty M-A-6 were not rerun by me. Not decision-critical: the DoD asks that parity passes, which K-7 shows, and two investigators report the controls independently with saved work directories.

## Proposed errata (for the front office; testimony unchanged)

- **X-1.**
  - Original: MORIARTY.md M-A-9 says the `0.4.0-alpha.2` grep hits are README L22 and CHANGELOG L20.
  - Correction: there are 3 hits, CHANGELOG L20, CHANGELOG L40 and README L22 (K-10). L40 is the new Fixed entry and is accurate.
  - WATSON_REPAIRS R-1 "Effort" repeats the omission. R-1's acceptance check is already correct.
  - Affected decisions: none.
- **X-2.**
  - Original: E-1 says "README L5 is accurate pre-existing text".
  - Suggested precision: README L5 is accurate for operation directives, which `--operations` carries into operation metadata. Type-, field- and schema-level directives are not emitted (front-office probe; Moriarty M-A-7). L5 is outside this diff.
  - Affected decisions: none.
- **X-3, coverage matrix row "Issue #19 comment: Not read by Watson".**
  - The checker read it. It is a CodeRabbit auto-generated issue-planner notice with no scope or DoD content.
  - The row can be marked closed.
  - Affected decisions: none.
- **X-4, presentation.**
  - The case papers name R-1, R-2a/R-2b and R-3 in finding notes, but neither case.json nor CASE_FILE.md lists the repairs themselves.
  - "Batched follow-ups" lists finding IDs only. records.md asks that the repairs of FOLLOW_UP findings be listed under that heading.
  - Add the repair IDs with one-line edits, or a pointer to evidence/watson/WATSON_REPAIRS.md.
  - If R-2b is listed, use the `wesley/` path, not `$WESLEY_REPO` (see check 3).
  - Affected decisions: none.

## Sampling

I sampled no claims. Cross-examination sampling was not assigned, and I reopened every cited source for the mandatory checks instead.

## Recommendation

Issue as drafted: READY at 2c10409b82adf2b2e34fa94afe30d5a9cd41589a, within the examined scope.

X-1 to X-4 are non-material corrections and presentation fixes. Adopting them changes no material conclusion and needs no recheck, unless the edit changes a finding, a disposition or the decision.

The decision does not replace the owner's merge authorization. Two owner actions remain:

- the owner's choice under issue #19 section 3 (F-3)
- taking the PR out of draft.

## Retained resources

- Worktrees bs-wt26-checker-head and bs-wt26-checker-red under $TMPDIR/… Both are clean and can be removed with `git worktree remove` without --force.
- Parity outputs in evidence/checker/parity-head/. Wesley may have written `.parley-vous` receipts inside that work directory.
- evidence/checker/parity-head.stdout.txt.
