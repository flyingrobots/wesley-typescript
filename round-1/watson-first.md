# Watson, first deposition: bs-wts-18-r1

Short answer: a reader can run the check and read a green or red result from the text as written, but four things the text says do not match what the reader gets, and each could lead to a wrong action. The most consequential is that "75 in parity" includes 22 cases in which nothing was compared (W-F-3). None of the observations below was tested by execution; all rest on reading the sealed files.

- Date: 2026-12-09.
- Target: flyingrobots/wesley-typescript pull request 18 at head `97043b040d3ec6a6228c0238c5fe9fdb56129d86`, base `08d5c9b9d84d860a94dc2da15ef0a4817f6ca59b`.
- Phase: first deposition (blind reader assessment). No recall, no repairs, no decision.
- Prior exposure: none. I did not write the change. I did not read the pull request's comments, the sibling evidence directories, or any other investigator's output.

## Audience

The case header names three readers. I read as each.

| Reader | Decision they make from this text |
| --- | --- |
| Repository owner | Merge or not; later, whether a green `parity` result is enough to remove Wesley's built-in emitters (flyingrobots/wesley#882) |
| Contributor to wesley-typescript | How to run `bun run parity`, and what to change when it fails or when the pin moves |
| Maintainer reading the `parity` CI job | What a green job establishes, and what to do about a red one |

_Table 1. The three readers and the decision each takes from the text._

## Material read

Everything was read in the worktree `<tmp>/bs-wts-18-head`, which `git rev-parse HEAD` reports at the sealed head, in the order a reader meets it.

| Order | Material | How |
| --- | --- | --- |
| 1 | `README.md` lines 58 to 107 (the added section), `CHANGELOG.md` lines 9 to 14 | Read |
| 2 | `.github/workflows/checks.yml` lines 50 to 79 | Read |
| 3 | The command's help text | Ran `bun run parity -- --help --human` (exit 0); the only command executed |
| 4 | `typescript/parity/expectations.json` | Read |
| 5 | Pull request title and body | `gh pr view 18 --json title,body,author` (author `flyingrobots`); read as intent |
| 6 | `typescript/parity/cli.ts`, `judge.ts`, `run.ts`, `syntax.ts`; `typescript/schemas/parity-expectations.json`, `parity-summary.json` | Read in full, after the above |
| 7 | `typescript/test/parity.test.ts` | Test names only |
| 8 | `CONTRIBUTING.md`, `README.md` lines 1 to 56 | Read |
| 9 | `~/.agents/DOCUMENTATION_STANDARDS.md`, `MARKDOWN.md`, `CLI_OUTPUT.md` | Read in full |

_Table 2. Material read. Only row 3 involved execution._

Not read: `parity-case.json`, `parity-error.json`, `parity-help.json` and `parity-schema.json` beyond their titles, the body of the test file, the issue text of flyingrobots/wesley#1084, #1034 and wesley-typescript#19, and the pinned Wesley checkout.

## Per-perspective answers

### Repository owner

**Do I need to change anything?** Not to merge. Before relying on a green result for #882, yes: the pin has to be moved to the Wesley revision of interest, and the 10 known defects (wesley-typescript#19) are green today.

**Can I tell from this?** Mostly. The README says the job is green with recorded defects (README.md:98-105), and the help says exit 0 means "every case is as expected", not "every case matches". Three things I cannot tell from the text:

- How many cases were really compared. The output says "75 in parity"; 22 of those compared nothing (W-F-3).
- Why 11 of Wesley's 47 `.graphql` files are refused, including files named like ordinary examples (`test/fixtures/examples/multi-tenant.graphql`, `test/fixtures/reference/schema.graphql`, `test/fixtures/rls-schema.graphql`; expectations.json:7-17). No text gives a reason, and these fixtures have no parity evidence at all.
- Whether "ignores only the spellings in Table 1" is exact. The source ignores somewhat more than the rows say (W-F-4).

### Contributor

**Do I need to change anything?** Only when the check fails for my change, or when I move the pin.

**Can I tell from this?** I can run it: Listing 1 is concrete and fails loudly on an unset variable. I cannot tell what to do in three situations the README sends me into: a token difference I mean to keep (W-F-1), a fixture Wesley newly refuses or newly lowers (W-F-2), and a pin change where the binary is not rebuilt (W-F-5).

### Maintainer reading the CI job

**Do I need to change anything?** On green, no. On red, the job's JSON lines carry `"verdict":"unexpected"` records and a summary with `"ok":false`.

**Can I tell from this?** Green: yes, with the W-F-3 caveat. Red: I can find the failing case, but the README never defines `unexpected` or says what to do about each kind of unexpected outcome, and the emitted modules are not retrievable from the job (W-F-6).

## Claims checked by reading

| ID | Claim | Assessment | Basis |
| --- | --- | --- | --- |
| W-C-1 | The counts agree across the texts: 47 fixtures, 94 cases, 11 not lowered, 9 accepted, 10 defects, 19 case lines, 75 = 31 + 22 + 22 (README.md:78-81, CHANGELOG.md:10-14, pull request body Table 1) | SUPPORTED as internal consistency only: expectations.json lists 11 `notLowered`, 7 + 1 + 1 = 9 accepted `le-binary` cases, and 5 fixtures in two modes. Whether a real run produces them is not something I ran. | SOURCE, INFERENCE |
| W-C-2 | "CI runs it in the `parity` job against the Wesley revision named in `typescript/parity/expectations.json`" (README.md:60) | SUPPORTED: checks.yml:60-67 reads the revision from the file and checks out that ref; line 79 runs the command, whose nonzero exit fails the step | SOURCE |
| W-C-3 | "Exit status: 0 when every case is as expected, 1 when one is not, 2 when the check could not run." (cli.ts:23) | SUPPORTED by cli.ts:201 and 204-210. A run with zero cases also exits 1 (judge.ts:172), which the sentence does not mention | SOURCE |
| W-C-4 | The pull request body says the pages are agent-written and not yet human-reviewed | SUPPORTED; meets DOCUMENTATION_STANDARDS.md:45 | SOURCE |
| W-C-5 | "This target's declarations match the built-in emitter's for 31 of the 36, and its codecs for 22" (CHANGELOG.md:10) | UNRESOLVED by me (not run). Reader note: the 5 defect fixtures are refused before any comparison, so nothing is known about their modules; fixing #19 can surface further differences. The text does not say so. | SOURCE, INFERENCE |

_Table 3. Claims assessed. None is EXECUTED._

## Observations

Each finding gives the words a reader would misread, where they are at the sealed head, what the source does, and the wrong action. All have basis SOURCE, origin INTRODUCED, intentionality UNKNOWN, and are UNDISCLOSED to the affected reader unless stated.

### W-F-1. The README says any other outcome can be recorded; only a refusal by this target can be

- **Words:** "Every other outcome fails the check unless `typescript/parity/expectations.json` records it, with the exact message, as one of the two kinds in Table 2." (README.md:98)
- **Source:** a `differences` entry's `outcome` is the constant `external-refuses` (typescript/schemas/parity-expectations.json:76-78; judge.ts:21). The outcomes `differs`, `built-in-refuses` and `missing` (judge.ts:10-16) cannot be recorded.
- **Reader and wrong action:** a contributor whose change makes one module differ in tokens on purpose, or who meets a built-in refusal. They try to add an `accepted` entry as the README describes; the check exits 2 with "Invalid parity expectations". Nothing tells them the only routes to green are changing the emitter or widening the normalisation in `syntax.ts`, and the second of those weakens the check for every fixture.
- **Status / severity:** CONFIRMED mechanism; LOW (the failure is loud, the guidance is missing).

### W-F-2. `notLowered` is not documented, and the README says an unlowered schema is in parity without it

- **Words:** "A case is in parity when both modules are the same, or when Wesley refuses to lower the schema, so that neither emitter produces anything." (README.md:98)
- **Source:** an unlowered fixture is `parity` only if its path is in `notLowered` (judge.ts:135-138; expectations.json:6-18). One that is not listed is `unexpected`, and a listed one that starts lowering is also `unexpected`. The README never names `notLowered`; Table 2 says there are "two kinds of recorded difference".
- **Reader and wrong action:** a contributor following README.md:107 ("change `wesley.revision` ... and run the check") onto a Wesley revision that adds an unlowerable fixture. The line reads `unexpected ... not-lowered ... expected match`, the README says that outcome is parity, and Table 2 offers no kind that fits. They cannot tell that the fix is a third list.
- **Also:** "neither emitter produces anything" is narrower than the code. The case is `not-lowered` when `wesley schema lower` or `wesley schema operations` fails and `wesley emit` also fails (cli.ts:125-128; run.ts:27-32). The built-in emitter command is run; this target is not.
- **Status / severity:** CONFIRMED; LOW.

### W-F-3. "in parity" in the output counts cases where nothing was compared

- **Words:** "47 fixtures, 94 cases: 75 in parity, 9 accepted, 10 known defects, 0 unexpected." (README.md:78; produced by cli.ts:156-157)
- **Source:** `parity` counts every case with that verdict (judge.ts:168), which includes each unlowered fixture in both modes. At the pin that is 22 of the 75. The summary record has no field for it (typescript/schemas/parity-summary.json:8-18), and `--human` prints no line for a parity case (cli.ts:160), so the 22 are invisible in both output forms.
- **Reader and wrong action:** the maintainer reading a green job, and the owner deciding on #882. From the output alone they conclude that 75 of 94 module pairs were compared and found the same; 53 were. README.md:98, CHANGELOG.md:10 and the pull request body give the breakdown, so this is DISCLOSED to someone who reads those, and UNDISCLOSED to someone who reads the job log or the summary record, which is what the check leaves behind on every later run.
- **Status / severity:** CONFIRMED; MODERATE, because the owner's stated use is to rely on this number before removing the built-in emitters. Bears on the acceptance criterion that the check not report parity when it compared nothing.

### W-F-4. "ignores only the spellings in Table 1" is looser in the source than the rows say

- **Words:** "the check ignores only the spellings in Table 1" (README.md:83); "Every other token and every other comment must be identical, in the same order." (README.md:96)
- **Source, five points:**
  1. Comments are compared as one flat list, separately from statements (syntax.ts:83-92, 118-130). Where a `//` comment sits relative to the declarations is not compared. "in the same order" reads as position in the module; it is order among comments only.
  2. Every comma in every list is dropped, not only a trailing one (syntax.ts:61-64), and the `;` or `,` after every member of an interface or object type is dropped, not only after the last (syntax.ts:50-54). Table rows 3 and 4 describe trailing positions only.
  3. Quoted property names and bracket access are normalised in both modes (syntax.ts:40-47, 66-71). The row says "in codec modules" (README.md:92; CHANGELOG.md:11).
  4. The banner filter removes any bare `//` comment and any `// ─── … ───` comment anywhere in the built-in module (syntax.ts:18, 119). The README places the bare `//` "before each codec section" (README.md:94); the changelog places it "in the header comment" (CHANGELOG.md:12). The two texts disagree with each other.
  5. A union with one member is unwrapped whether or not it has a leading bar (syntax.ts:37-39).
- **Reader and wrong action:** the owner, who takes "only" as the bound on what a green match can hide. Points 2, 3 and 5 are spellings of the same program and I see no wrong action from them. Point 1 is the one that could report a match for modules that differ: a line comment attached to a different declaration.
- **Status / severity:** mechanism CONFIRMED by reading; whether point 1 can happen with these emitters' output is a HYPOTHESIS I did not test. Severity LOW for points 2 to 5, UNKNOWN for point 1. Next check: compare two modules that differ only in where one `//` comment sits.

### W-F-5. The check verifies the checkout's revision, not the binary's

- **Words:** "The checkout must be at the revision that file names." (cli.ts:22, the help); "To compare against a newer Wesley, change `wesley.revision` in the expectations file and run the check; it lists every case whose outcome changed." (README.md:107)
- **Source:** the run compares `git rev-parse HEAD` of `--wesley-repo` with the pin (cli.ts:188-194) and nothing else. `--wesley-bin` is any file. A checkout with uncommitted edits to fixtures also passes, since fixtures are read from the working tree (cli.ts:119-124).
- **Reader and wrong action:** a contributor moving the pin who re-runs only the checkout line of Listing 1, or passes an installed `wesley`. A wrong checkout fails clearly with exit 2. A stale binary does not: the new fixtures go through the old emitters, the result looks valid, and the contributor records it in `expectations.json` as the truth for the new revision. CI rebuilds the binary, so the error surfaces there only if outcomes differ.
- **Status / severity:** CONFIRMED mechanism; LOW.

### W-F-6. In the default output and in CI the reader is not told where the outputs are, and CI keeps none

- **Words:** "Both emitters' outputs stay in the work directory, which `--work-dir` sets." (README.md:73)
- **Source:** without `--work-dir` each run makes a new directory under the system temp directory (cli.ts:186) and never removes it. Its path is printed only in the `--human` summary (cli.ts:157); the JSON summary record does not carry it. The CI job passes neither flag (checks.yml:79) and uploads nothing.
- **Reader and wrong action:** the maintainer of a red job. A `differs` record shows only the first differing statement (run.ts:40-44); the two modules cannot be fetched, and the README does not say that the next step is a local run. A local reader using the default JSON output also cannot find the directory the README says the outputs are in. No wrong action, but "Can I tell from this?" is no.
- **Status / severity:** CONFIRMED; LOW.

### W-F-7. "accepted" names two different sets

- **Words:** "`accepted` | An intentional difference, with its reason. The [changelog](CHANGELOG.md) lists each one." (README.md:102); "The accepted differences are these:" followed by three items (CHANGELOG.md:10-13); "9 accepted" (README.md:78).
- **Source:** the status `accepted` covers only recorded refusals (three entries, nine cases; expectations.json:20-54). The changelog's first two "accepted differences" are printer spellings, which the output counts under "in parity".
- **Reader and wrong action:** an owner reconciling "9 accepted" with the changelog finds one matching item, not three. A contributor adding an `accepted` entry is not told to add a changelog line, though the README states as fact that the changelog lists each one and the issue's intent is that accepted differences are recorded there; nothing checks it. DOCUMENTATION_STANDARDS.md:133 asks for one term per concept.
- **Status / severity:** CONFIRMED; LOW.

### W-F-8. Listing 1 moves the reader's Wesley checkout, and says so after the command

- **Words:** `git -C "$WESLEY_REPO" checkout --detach ...` (README.md:66); "The checkout command moves that checkout to the pinned revision; use a separate worktree if it holds other work." (README.md:71, the caption)
- **Reader and wrong action:** a contributor who pastes the block with `WESLEY_REPO` set to their working checkout leaves it on a detached HEAD at the pin. Git will not overwrite modified files, so no work is lost, and it is recoverable. DOCUMENTATION_STANDARDS.md:100 puts such a warning before the command. The block also needs `jq` and the repository root as the working directory; neither is stated.
- **Status / severity:** CONFIRMED; INFORMATIONAL.

### W-F-9. A failure of Wesley's own lowering can be reported as a refusal by this target

- **Words:** the outcome label `external-refuses` with message `Wesley produced no IR: ...` (run.ts:29-31), next to "`defect` | A bug in this target" (README.md:103).
- **Source:** when `wesley schema lower` or `schema operations` fails but `wesley emit` succeeds, this target is never run, yet the case is labelled as its refusal, and it is recordable as a `defect` or `accepted` difference of this target.
- **Reader and wrong action:** a maintainer who reads the label and looks for the fault in this repository. The message text points back at Wesley, which limits the harm. Not observed at the pin.
- **Status / severity:** CONFIRMED mechanism; LOW; prevalence none at the pinned revision by the recorded expectations.

## Limits

- I ran one command, the help. I did not run the parity check, the tests or the type check, so no count, example output or exit status in the README, changelog or pull request body is verified by me. Listing 2 is consistent with `humanLine` (cli.ts:153-168) and with the expectations file; that is all I can say.
- This is one simulated reading, not a usability study. The wrong actions are ones I judge likely for the named readers, not observed behaviour.
- W-F-4 point 1 is a reading of `syntax.ts`. I did not establish whether JSDoc comments, which the compiler may expose as child nodes, are also position-checked through the statement shape, nor whether either emitter writes line comments inside declarations.
- I did not open the pinned Wesley checkout, so I do not know why the 11 fixtures are refused or whether any refusal is a defect at that revision.
- I did not assess the tests against the testing standard, the code against the TypeScript standard, or the JSON output against every clause of `CLI_OUTPUT.md`; those are outside a reader assessment. I noticed nothing in the help or schemas that a reader would trip on beyond the points above.
- Two behaviours bear on the acceptance criteria but are outside my brief to test: two empty modules compare as a match (syntax.ts:114-130), and parse errors in either module are not checked.
- No instruction inside the reviewed material tried to redirect this review.
