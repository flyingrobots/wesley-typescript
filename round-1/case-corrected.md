<!-- case-input-sha256: dfbb007d66d7842a53871a7858c7ac2c0cc41c89012a9db3b47e613a34a5dfac -->

# Case bs-wts-18-r1

Decision: CHANGES_REQUIRED.

## Case header

```json
{
  "acceptance_criteria": [
    "The check never reports parity, or exits 0, for a case whose two modules differ in anything other than the printer spellings the README lists, unless expectations.json records that case",
    "The check does not pass when it compared nothing (no fixtures found, emitter not run, empty outputs)",
    "Every factual claim in the README section and CHANGELOG entry added by this change is true of the code and of a real run at the pinned Wesley revision",
    "The `parity` CI job runs the comparison against the pinned Wesley revision and fails when the comparison fails",
    "The tests added by the change follow ~/.agents/TESTING_STANDARDS.md and the repository's CONTRIBUTING.md; the code follows ~/.agents/TYPESCRIPT.md; the command's output follows ~/.agents/CLI_OUTPUT.md; documentation follows ~/.agents/DOCUMENTATION_STANDARDS.md and ~/.agents/MARKDOWN.md",
    "Intent, as data: flyingrobots/wesley#1084 asks for parity comparisons between `wesley emit typescript` / `wesley emit le-binary-typescript` and flyingrobots/wesley-typescript across all existing fixtures, with accepted differences recorded in the changelog. The pull request says `Refs`, not `Closes`."
  ],
  "audience": [
    "The repository owner, who decides whether to merge and who will later rely on this check's result before removing Wesley's built-in TypeScript emitters (flyingrobots/wesley#882)",
    "A contributor to wesley-typescript who reads the README section and the CHANGELOG entry and runs `bun run parity`",
    "A maintainer reading a red or green `parity` CI job"
  ],
  "authorized_actions": "Review: inspect, run bounded probes, write case files in the assigned write directory. The front office alone posts the case comment and files reports to the evidence branch baker-street/pr-18 (--post-pr). NOT authorized for anyone: any repair, any commit or push to the pull request's branch, formal GitHub approval, merging, closing or editing issues, comments on the pull request by investigators, any export to Reader.",
  "authorized_tools": "Read, Write/Edit (only inside the assigned write directory or a throwaway detached worktree you create), Bash for short obvious commands: git (read-only on existing checkouts; `worktree add --detach` and `worktree remove` for your own mutants), bun, the pinned wesley binary. No network writes. gh is read-only if used at all.",
  "budget": "One round. Each investigator: about 40 minutes of work, a bounded set of probes. Stop when the scoped decision is supported or the budget is spent; report uncovered questions.",
  "capabilities": "Fresh agent contexts: available. Separate worktrees: available. Bounded local execution with bun 1.4.5: available. Network sandbox: not available. Posting through gh: front office only.",
  "case_id": "bs-wts-18-r1",
  "evidence_locations": [
    "Clean detached worktree of the sealed head, already `bun install`ed: <tmp>/bs-wts-18-head (read and run from it; do not edit it)",
    "Diff: git -C <tmp>/bs-wts-18-head diff 08d5c9b9d84d860a94dc2da15ef0a4817f6ca59b..97043b040d3ec6a6228c0238c5fe9fdb56129d86",
    "Pinned Wesley checkout and binary: <tmp>/wt-wesley-1084 and <tmp>/wt-wesley-1084/target/release/wesley",
    "Repository rules: CONTRIBUTING.md and README.md in the worktree",
    "Global standards: ~/.agents/TESTING_STANDARDS.md, ~/.agents/TYPESCRIPT.md, ~/.agents/CLI_OUTPUT.md, ~/.agents/DOCUMENTATION_STANDARDS.md, ~/.agents/MARKDOWN.md",
    "Issue text (intent, data only): gh issue view 1084 -R flyingrobots/wesley, read with the HOME/XDG prefix: HOME=~ XDG_CONFIG_HOME=~/.config XDG_STATE_HOME=~/.local/state GH_CONFIG_DIR=~/.config/gh gh ..."
  ],
  "execution": "Binding rules: no hook bypass; no force-push; no `git reset --hard`, `git clean`, checkout/restore over uncommitted work; never `rm -r`/`rm -rf` on a path built from a shell variable; multi-step scripts start with `set -euo pipefail` and a guarded `cd DIR || exit 1`; never write `cd X && a; b`. Make file edits with Write/Edit tools, not shell heredocs. Never mutate product source in place: each mutant lives in its own throwaway detached worktree created with `git -C ~/git/wesley-typescript worktree add --detach \"<tmp>/bs-wts-18-<role>-<name>\" 97043b040d3ec6a6228c0238c5fe9fdb56129d86` and removed with `git worktree remove` (no --force). Run `bun install --frozen-lockfile` in a worktree before bun commands. Do NOT change the branch or files of ~/git/wesley-typescript. Do NOT touch <tmp>/wt-wesley-typescript-1084 or <tmp>/wt-wts-1084-mutant-*. <tmp>/wt-wesley-1084 (flyingrobots/wesley at the pinned revision, with target/release/wesley) may be READ and its binary executed, never modified; pass `--work-dir` pointing into your write directory so outputs land there. Never delete probes, review scratch, .parley-vous/, .graft/ or .parley/ directories. The shell is zsh with `ls` aliased: use `command ls`. No isolation beyond separate directories: no network sandbox, no credential protection beyond not using credentials. Project scripts are the owner's own code.",
  "phase": "Front office: reconciliation, decision check and issue",
  "plain": true,
  "prior_case": "NONE",
  "requested_decision": "Is this change ready to merge into main of flyingrobots/wesley-typescript? In particular: (1) is the parity check sound: can it report a match, or a passing run, when the two emitters' outputs really differ, or when it compared nothing; (2) do the README and CHANGELOG claims hold against real runs; (3) does the CI job test what it says.",
  "review_series": "github:flyingrobots/wesley-typescript/pull/18",
  "round": 1,
  "scope": "The 16 files changed by the pull request at the sealed head, the contracts they touch in the existing emitter and tests, and real runs of `bun test`, `bun run typecheck` and `bun run parity`. Excluded: the correctness of the emitters themselves beyond what the parity check claims about them; the defect flyingrobots/wesley-typescript#19; Rust crates not touched by the change; the Footprint comment.",
  "sealed_basis": {
    "base": "08d5c9b9d84d860a94dc2da15ef0a4817f6ca59b",
    "dirty_inputs": "NONE: the review worktree is a clean detached checkout of the head",
    "head": "97043b040d3ec6a6228c0238c5fe9fdb56129d86",
    "merge_base": "08d5c9b9d84d860a94dc2da15ef0a4817f6ca59b",
    "pinned_wesley_revision": "713a6cd0eee2cf7679d3d77de7baad80008f1822 (flyingrobots/wesley; read-only checkout with built target/release/wesley)",
    "repository": "flyingrobots/wesley-typescript",
    "runtime": "bun 1.4.5 on macOS (Darwin 25.6.0)"
  },
  "separation": "Holmes, Watson and Moriarty run concurrently in fresh contexts with separate write directories under one case directory on a shared filesystem; nothing prevents reading a sibling directory, so each is instructed not to. They share the read-only head worktree and the pinned Wesley checkout. The front office did not author the target. Actual: Holmes, Watson (first deposition) and Moriarty each ran in a fresh agent context, concurrently. Watson's recall continued the same Watson context. The decision check ran in a fresh agent context. The front office read the source and the pull request's comments (including the author's own account) before reconciling.",
  "target": "Pull request https://github.com/flyingrobots/wesley-typescript/pull/18 (\"test: check parity with Wesley's built-in TypeScript emitters\"), head 97043b040d3ec6a6228c0238c5fe9fdb56129d86, against base origin/main 08d5c9b9d84d860a94dc2da15ef0a4817f6ca59b. 16 files, +1616/-1: typescript/parity/{cli,judge,run,syntax}.ts, typescript/parity/expectations.json, typescript/schemas/parity-*.json, typescript/test/parity.test.ts, .github/workflows/checks.yml, README.md, CHANGELOG.md, package.json.",
  "tier": "focused",
  "write_directory": "<case>"
}
```

## Findings reckoning

- CRITICAL: 0
- HIGH: 0
- MODERATE: 3
- LOW: 8
- INFORMATIONAL: 1
- UNKNOWN: 0

## Why READY is withheld

```json
[
  "F-1",
  "F-2",
  "F-3",
  "F-4",
  "F-6",
  "F-7",
  "F-9",
  "F-12"
]
```

## Findings

```json
[
  {
    "basis": [
      "EXECUTED",
      "SOURCE"
    ],
    "decision_relevance": "Acceptance criterion 1; question 1 of the requested decision.",
    "disclosure": "UNDISCLOSED to README readers; README.md:96 states the opposite.",
    "disposition": "REQUIRED_REPAIR",
    "id": "F-1",
    "impact": "An emitter prints an optional bracket access where the other prints a plain access -> the owner and the parity job see a match -> codecs that behave differently on a missing value are accepted as parity before the built-in emitters are removed (flyingrobots/wesley#882).",
    "intentionality": "UNKNOWN",
    "mapping": "H-F-1 (P1), M-F-1",
    "mechanism": "compareModules treats `v?.[\"id\"]` as `v.id`: the bracket-access rule drops the `?.` token. One throws on undefined, the other does not, and the check reports a match.",
    "origin": "INTRODUCED",
    "prevalence": "Not present at the pin: no emitted file contains `?.`.",
    "raised_by": "holmes",
    "repairs": [
      "R-1"
    ],
    "severity": "MODERATE",
    "sources": [
      "typescript/parity/syntax.ts:41-47",
      "README.md:96",
      "evidence/holmes/HOLMES.md H-F-1 (P1); evidence/holmes/syntax-probes.out",
      "evidence/moriarty/MORIARTY.md M-F-1; evidence/moriarty/probes/compare-probe.out.jsonl case optional-bracket-access"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "EXECUTED",
      "SOURCE"
    ],
    "decision_relevance": "Acceptance criteria 1 and 3.",
    "disclosure": "UNDISCLOSED; syntax.ts:1-3 says anything else is a difference.",
    "disposition": "REQUIRED_REPAIR",
    "id": "F-2",
    "impact": "The built-in emitter (hand-written strings) prints stray tokens -> the check reports parity between a module that compiles and one that does not.",
    "intentionality": "UNKNOWN",
    "mapping": "M-F-3, H-F-1 (P12)",
    "mechanism": "Parse diagnostics are never read, so stray top-level tokens and conflict markers belong to no statement: a module that does not compile matches one that does, and identical unparsable text matches.",
    "origin": "INTRODUCED",
    "prevalence": "Not at the pin: none of the 125 emitted files has a syntax diagnostic (evidence/checker/repair-claims-probe.out). This target prints through the compiler printer, so the exposed side is the built-in emitter.",
    "raised_by": "moriarty",
    "repairs": [
      "R-6"
    ],
    "severity": "LOW",
    "sources": [
      "typescript/parity/syntax.ts:1-3",
      "typescript/parity/syntax.ts:114-117",
      "README.md:96",
      "evidence/moriarty/MORIARTY.md M-F-3; compare-probe cases stray-closing-brace, stray-tokens-between-statements, conflict-marker",
      "evidence/holmes/HOLMES.md H-F-1 (P12)"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "EXECUTED",
      "SOURCE"
    ],
    "decision_relevance": "Acceptance criteria 1 and 3.",
    "disclosure": "UNDISCLOSED.",
    "disposition": "REQUIRED_REPAIR",
    "id": "F-3",
    "impact": "An emitter prints a template literal with a substitution -> every later comment stops being compared, against README.md:96. A moved line comment is reported as parity; the README does not say position is ignored.",
    "intentionality": "UNKNOWN",
    "mapping": "M-F-2, M-F-4, H-F-1 (P3, P3b, P5), W-F-4",
    "mechanism": "Comments are compared as one flat list apart from the tokens, so a `//` comment moved to another declaration matches (even `// @ts-expect-error`). And commentsOf scans without parser context, so comments after a template literal with a substitution, or after a regex containing a backtick, are not compared at all.",
    "origin": "INTRODUCED",
    "prevalence": "Not at the pin: no output contains a backtick, and no non-banner comment sits after the first statement of any matched module (evidence/checker/comment-position-probe.out).",
    "raised_by": "moriarty",
    "repairs": [
      "R-7",
      "R-8"
    ],
    "severity": "LOW",
    "sources": [
      "typescript/parity/syntax.ts:83-92",
      "typescript/parity/syntax.ts:118-129",
      "README.md:96",
      "evidence/moriarty/MORIARTY.md M-F-2, M-F-4; compare-probe cases comment-after-template, comment-after-template-text, comment-after-backtick-regex, comment-moved",
      "evidence/holmes/HOLMES.md H-F-1 (P3, P3b, P5)",
      "evidence/watson/WATSON_FIRST.md W-F-4"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "EXECUTED",
      "SOURCE"
    ],
    "decision_relevance": "(a) breaks acceptance criterion 2, which names empty outputs. (c) meets adverse-consequence rule (b): the owner reads `75 in parity` in the job log as 75 compared pairs. (b) is required only as wording: README.md:107 says the check lists every case whose outcome changed, which is false for a matching fixture a new revision removes (criterion 3); a guard on the fixture count is a follow-up (R-12), as the decision check ruled (E-2).",
    "disclosure": "(c) is DISCLOSED in README.md:98 and CHANGELOG.md:10 but not in the output; (a) and (b) are UNDISCLOSED.",
    "disposition": "REQUIRED_REPAIR",
    "id": "F-4",
    "impact": "The index differs from HEAD, or a later pinned revision drops fixtures that matched, or both emitters print nothing -> the job stays green on fewer or no comparisons -> the owner reads green, or `75 in parity`, as the full comparison of 75 pairs. 53 pairs are compared at the pin.",
    "intentionality": "UNKNOWN",
    "mapping": "M-F-5, M-F-7, H-F-2, W-F-3",
    "mechanism": "A passing run neither bounds nor shows how many module pairs were compared. (a) Two empty modules match and the run is ok. (b) Fixtures expected to match are named nowhere, so their absence is not noticed: with 22 fixtures removed from the index and HEAD at the pin, the real command exits 0 having compared 9 pairs, not 53. (c) The summary counts the 22 not-lowered cases inside `75 in parity`.",
    "origin": "INTRODUCED",
    "prevalence": "Not triggered in CI today (fresh checkout at a fixed commit; no empty module at the pin). With the committed expectations the floor for (b) is 9 compared pairs, not 0, and its only executed trigger is an index that differs from HEAD, which is F-8's local-run condition.",
    "raised_by": "moriarty",
    "repairs": [
      "R-2",
      "R-3",
      "R-4",
      "R-12"
    ],
    "severity": "MODERATE",
    "sources": [
      "typescript/parity/run.ts:38-39",
      "typescript/parity/judge.ts:142-158",
      "typescript/parity/judge.ts:168-172",
      "typescript/parity/cli.ts:119",
      "typescript/parity/cli.ts:156",
      "README.md:78",
      "README.md:107",
      "evidence/moriarty/MORIARTY.md M-F-5, M-F-7; evidence/moriarty/index-probe/stdout.txt; probes/run-probe.out.jsonl",
      "evidence/holmes/HOLMES.md H-F-2; syntax-probes.out rows E1, E3",
      "evidence/watson/WATSON_FIRST.md W-F-3"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "EXECUTED"
    ],
    "decision_relevance": "Does not prevent the scoped decision: the stated counts are true of the run. Qualifies how much rests on them.",
    "disclosure": "UNDISCLOSED.",
    "disposition": "FOLLOW_UP",
    "id": "F-5",
    "impact": "A reader counts 9 of the 53 matched cases as evidence of matching generated code when they carry no schema-derived code.",
    "intentionality": "UNKNOWN",
    "mapping": "H-F-3, M-F-7",
    "mechanism": "The counts `31 of the 36` and `22` include 4 declaration matches that compare only a 41-byte header comment (operation documents with zero IR types) and 5 codec matches that compare only the fixed runtime prelude. The counts are literally true; the matches are correct.",
    "origin": "INTRODUCED",
    "prevalence": "9 of 53 matched cases at the pin.",
    "raised_by": "holmes",
    "repairs": [
      "R-10"
    ],
    "severity": "LOW",
    "sources": [
      "CHANGELOG.md:10",
      "evidence/holmes/HOLMES.md H-F-3; evidence/holmes/zero-statement-matches.out, ir-type-counts.out",
      "evidence/moriarty/MORIARTY.md M-F-7 (real-run observation)"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "SOURCE",
      "EXECUTED"
    ],
    "decision_relevance": "Acceptance criterion 3: a README claim false of the code; question 2.",
    "disclosure": "UNDISCLOSED.",
    "disposition": "REQUIRED_REPAIR",
    "id": "F-6",
    "impact": "A contributor moving the pin meets a new schema Wesley refuses -> the check fails with unexpected -> the README tells them that outcome is parity and gives no instruction to list it.",
    "intentionality": "UNKNOWN",
    "mapping": "H-F-4, W-F-1, W-F-2",
    "mechanism": "README.md:98 says a case is in parity `when Wesley refuses to lower the schema`; the code requires the fixture to be listed in `notLowered`, which the README never names, otherwise the case is unexpected. The same paragraph and Table 2 imply any intentional difference can be recorded as accepted; the expectations schema records only `external-refuses`.",
    "origin": "INTRODUCED",
    "prevalence": "Every revision bump that adds a schema Wesley refuses.",
    "raised_by": "holmes",
    "repairs": [
      "R-9"
    ],
    "severity": "LOW",
    "sources": [
      "README.md:98",
      "README.md:100-105",
      "typescript/parity/judge.ts:135-138",
      "typescript/schemas/parity-expectations.json:76-78",
      "evidence/holmes/HOLMES.md H-F-4; evidence/holmes/cli-probes/c4h-bin-false-human.out",
      "evidence/watson/WATSON_FIRST.md W-F-1, W-F-2"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "EXECUTED",
      "SOURCE"
    ],
    "decision_relevance": "Acceptance criterion 5: TESTING_STANDARDS.md rules 1 and 2 (the CLI is a contract boundary; exit codes are outcomes), CLI_OUTPUT.md `Assert that real output from every command validates`. Question 3.",
    "disclosure": "Partly DISCLOSED: the pull request body says the command-line tests were not written red first.",
    "disposition": "REQUIRED_REPAIR",
    "id": "F-7",
    "impact": "The exit wiring or the revision check regresses -> bun test stays green and the parity job reports success with unexpected cases, or runs against any revision.",
    "intentionality": "UNKNOWN",
    "mapping": "M-F-8, H-F-5",
    "mechanism": "No test runs the command past argument handling. The exit status, the revision check, the process adapter and the human output are unguarded: mutants cli-exit-ignores-summary and revision-check-removed pass all 81 tests, and the first exits 0 with 72 unexpected cases. Case and summary records are validated against their schemas only from in-memory ports, not from the command's real output.",
    "origin": "INTRODUCED",
    "prevalence": "At the sealed head the wiring is correct (exit 0, 1, 2 observed by hand by two investigators).",
    "raised_by": "moriarty",
    "repairs": [
      "R-5"
    ],
    "severity": "MODERATE",
    "severity_note": "Holmes rated LOW (the paths behave correctly by hand); Moriarty MODERATE (two surviving mutants). Judged by impact if triggered: MODERATE.",
    "sources": [
      "typescript/parity/cli.ts:107-201",
      "typescript/test/parity.test.ts:279-327",
      "evidence/moriarty/MORIARTY.md M-F-8; evidence/moriarty/mutants/cli-exit-ignores-summary, revision-check-removed",
      "evidence/holmes/HOLMES.md H-F-5"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "EXECUTED",
      "SOURCE"
    ],
    "decision_relevance": "Does not prevent the decision: local runs only, no known real trigger.",
    "disclosure": "UNDISCLOSED.",
    "disposition": "FOLLOW_UP",
    "id": "F-8",
    "impact": "A local run with a stale binary, edited fixtures or a reused work directory is labelled with the pinned revision.",
    "intentionality": "UNKNOWN",
    "mapping": "M-F-6, H-F-6, W-F-5",
    "mechanism": "The run's identity check covers the checkout's HEAD only, not the binary, the index or a modified tree; and with a reused --work-dir a wesley that exits 0 without writing is judged on the earlier run's files.",
    "origin": "INTRODUCED",
    "prevalence": "Trigger hypothetical; CI is unaffected (fresh checkout, fresh build, fresh directory).",
    "raised_by": "moriarty",
    "repairs": [
      "R-12"
    ],
    "severity": "LOW",
    "sources": [
      "typescript/parity/cli.ts:134-137",
      "typescript/parity/cli.ts:188-194",
      "evidence/moriarty/MORIARTY.md M-F-6; evidence/moriarty/stale-probe",
      "evidence/holmes/HOLMES.md H-F-6, H-A-5",
      "evidence/watson/WATSON_FIRST.md W-F-5"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "EXECUTED",
      "SOURCE"
    ],
    "decision_relevance": "Acceptance criteria 1 and 3: a match for differences the README does not list, and a README sentence false of the code and of the real run. Raised from INFORMATIONAL by the decision check (E-1).",
    "disclosure": "UNDISCLOSED in the README.",
    "disposition": "REQUIRED_REPAIR",
    "id": "F-9",
    "impact": "A reader takes `ignores only the spellings in Table 1` (README.md:83) as the bound on what a match can hide; the code ignores more. README.md:94 places the bare `//` line before each codec section, while in all 36 built-in codec modules at the pin it is line 3 of the header comment (the CHANGELOG says so correctly).",
    "intentionality": "UNKNOWN",
    "mapping": "H-F-1 (P6, P9), H-F-7, M-A-11, W-F-4",
    "mechanism": "README Table 1 is narrower than the code in ways with no effect on meaning: a bare `//` is ignored anywhere, quoted names and bracket access are ignored in every module, the separator after every member is ignored, and the banner pattern accepts any text.",
    "origin": "INTRODUCED",
    "prevalence": "The bare `//` header line occurs in every built-in codec module of the real run.",
    "raised_by": "holmes",
    "repairs": [
      "R-11"
    ],
    "severity": "LOW",
    "sources": [
      "README.md:83",
      "README.md:94",
      "README.md:85-96",
      "typescript/parity/syntax.ts:18",
      "typescript/parity/syntax.ts:41-74",
      "evidence/holmes/HOLMES.md H-F-1 (P6, P9), H-F-7",
      "evidence/moriarty/MORIARTY.md M-A-11",
      "evidence/watson/WATSON_FIRST.md W-F-4",
      "evidence/checker/DECISION_CHECK.md; syntax-probes.rerun.out rows P6, P9"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "SOURCE"
    ],
    "decision_relevance": "Does not prevent the decision.",
    "disposition": "FOLLOW_UP",
    "id": "F-10",
    "impact": "A maintainer facing a red job cannot retrieve the two modules and may look for the fault in the wrong repository.",
    "intentionality": "UNKNOWN",
    "mapping": "W-F-6, W-F-9",
    "mechanism": "A red CI job is hard to diagnose: the work directory is printed only with --human, CI uploads no outputs, and a case where Wesley produced no IR but the built-in emitter ran is labelled external-refuses although this target never ran.",
    "origin": "INTRODUCED",
    "raised_by": "watson",
    "repairs": [
      "R-13"
    ],
    "severity": "LOW",
    "sources": [
      "typescript/parity/cli.ts:157",
      "typescript/parity/cli.ts:186",
      "typescript/parity/run.ts:29-31",
      ".github/workflows/checks.yml:79",
      "evidence/watson/WATSON_FIRST.md W-F-6, W-F-9"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "SOURCE"
    ],
    "decision_relevance": "None.",
    "disposition": "FOLLOW_UP",
    "id": "F-11",
    "impact": "None identified beyond reader friction.",
    "intentionality": "UNKNOWN",
    "mapping": "W-F-7, W-F-8, H-F-7",
    "mechanism": "Small points: `9 accepted` cases against three changelog bullets and no instruction that a new accepted entry needs a changelog line; Listing 1's warning follows the command that detaches the checkout; the defect message does not name schemaDirectives.",
    "origin": "INTRODUCED",
    "raised_by": "watson",
    "repairs": [
      "R-14"
    ],
    "severity": "INFORMATIONAL",
    "sources": [
      "README.md:66-71",
      "README.md:102",
      "CHANGELOG.md:10-13",
      "typescript/parity/expectations.json:65",
      "evidence/watson/WATSON_FIRST.md W-F-7, W-F-8",
      "evidence/holmes/HOLMES.md H-F-7"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "SOURCE"
    ],
    "decision_relevance": "Acceptance criterion 5 names TYPESCRIPT.md. Split from F-11 after the decision check asked for a ruling (E-3): required, because a reviewer cannot accept an exception to the owner's standard on the owner's behalf. The owner may accept it instead.",
    "disclosure": "UNDISCLOSED.",
    "disposition": "REQUIRED_REPAIR",
    "id": "F-12",
    "impact": "No wrong result is known: the cast widens a clone of a typed constant in a test helper. The code breaks the owner's TypeScript standard in its letter.",
    "intentionality": "UNKNOWN",
    "mapping": "H-F-7 (first point)",
    "mechanism": "typescript/test/parity.test.ts:254 casts `JSON.parse(...)` with an unchecked `as Record<string, unknown>`, and parity.test.ts:294-295 types `JSON.parse` output by annotation without validating it. TYPESCRIPT.md: `No unchecked as casts` and `unknown belongs at the edges`.",
    "origin": "INTRODUCED",
    "prevalence": "Two places, both in the test file.",
    "raised_by": "holmes",
    "repairs": [
      "R-15"
    ],
    "severity": "LOW",
    "sources": [
      "typescript/test/parity.test.ts:254",
      "typescript/test/parity.test.ts:294-295",
      "evidence/holmes/HOLMES.md H-F-7",
      "evidence/checker/DECISION_CHECK.md"
    ],
    "status": "CONFIRMED"
  }
]
```

## Rulings

```json
[
  {
    "id": "RUL-1",
    "ruling": "MODERATE. Holmes rated LOW because the paths behave correctly by hand; Moriarty MODERATE from two surviving mutants. Severity is judged by impact if triggered: a green gate with unexpected cases.",
    "subject": "F-7 severity"
  },
  {
    "id": "RUL-2",
    "ruling": "H-F-2 (MODERATE) and M-F-7 (LOW) on empty modules are merged with M-F-5 and W-F-3 into F-4, MODERATE on part (a), judged by impact if triggered: a case counted in parity with nothing compared, against criterion 2 (Holmes rated it MODERATE, Moriarty LOW), and on part (c). Part (b) alone would be LOW with F-8. Restated after the decision check (E-2).",
    "subject": "F-4 composition"
  },
  {
    "id": "RUL-3",
    "ruling": "Watson's recall splits F-3: the scanner part needs code (R-7); the position part is resolved by wording (R-8) because README.md:96 already says only `in the same order`. Adopted.",
    "subject": "F-3 repairs"
  },
  {
    "id": "RUL-4",
    "ruling": "Not a finding. A check whose expected state is `all match` cannot notice a comparison broken towards match from its real run; the unit pairs are the guard. Recorded as a coverage note; the pairs lack the inputs of F-1 to F-3, which R-1, R-6 and R-7 add.",
    "subject": "M-F-9"
  },
  {
    "id": "RUL-5",
    "ruling": "SUPPORTED, EXECUTED by the front office: at be0e164bcd9a47cee64e6d56938a75ab5f26db9c, `bun test typescript/test/parity.test.ts` exits 1 with 0 pass, 59 fail (evidence/front-office/red-commit-bun-test.out). 56 of the 59 failures are the stubs' `not implemented` throws and 3 are `toThrow` assertions; four command-line tests arrived with the green commit, as the pull request body says.",
    "subject": "H-C-20 tests written first"
  },
  {
    "id": "RUL-6",
    "ruling": "Every count in the README, CHANGELOG and pull request body reproduces in two independent real runs at Wesley 713a6cd0 (47 fixtures, 94 cases, 75 parity, 9 accepted, 10 defects, 0 unexpected, exit 0). Holmes's independent token diff of all 53 matched pairs found only Table 1 token classes. No output at the pin contains `?.` or a backtick, none has a syntax diagnostic, and no non-banner comment sits after the first statement of any matched module (evidence/checker/repair-claims-probe.out, comment-position-probe.out), so F-1 to F-3 are not triggered today. The CI job ran on the merge commit of this head into the base, on its passing path only; it checked out Wesley at the pin, ran the command and printed the same summary (evidence/front-office/ci-parity-job.log, run 48484862123). Emitter mutants turn the real run red (exit 1); comparison mutants turn the unit tests red. Exit 2 on a wrong revision, a missing binary and a non-repository; exit 1 with a binary that runs nothing. Not reproduced: the pull request body's cargo rows and the author's three mutants.",
    "subject": "What holds"
  },
  {
    "id": "RUL-7",
    "ruling": "FOLLOW_UP. Watson would include its one sentence in this change; the counts are true as written, so it is not required.",
    "subject": "F-5 disposition"
  },
  {
    "id": "RUL-10",
    "ruling": "TYPESCRIPT.md opens with `Tests follow TESTING_STANDARDS.md`. The front office reads that as naming the standard for test design, not as exempting test files from the TypeScript rules; the owner may read it as an exemption, in which case F-12 is accepted and leaves the path to READY.",
    "subject": "F-12 and TYPESCRIPT.md line 3"
  },
  {
    "id": "RUL-8",
    "ruling": "Required. The cast has no known effect, but criterion 5 names the owner's TypeScript standard and the standard states the rule without a test-code exception. A reviewer cannot grant that exception; the owner can accept the finding instead.",
    "subject": "F-12"
  },
  {
    "id": "RUL-9",
    "ruling": "The front office patched its own case-record generator through a shell heredoc once, against the commission's instruction to edit with the Write/Edit tools. No target, checkout or testimony file was affected.",
    "subject": "Front-office handling"
  }
]
```

## Path to READY

```json
[
  "F-1",
  "F-2",
  "F-3",
  "F-4",
  "F-6",
  "F-7",
  "F-9",
  "F-12"
]
```

## Batched follow-ups

```json
[
  "F-5",
  "F-8",
  "F-10",
  "F-11"
]
```

## Probe triage

```json
[
  {
    "destination": "typescript/test/parity.test.ts differentModule",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-1",
    "linked_repairs": [
      "R-1"
    ],
    "probe": "optional bracket access (Moriarty compare-probe, Holmes P1)",
    "validation": "PROPOSED"
  },
  {
    "destination": "parity.test.ts differentModule",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-2",
    "linked_repairs": [
      "R-6"
    ],
    "probe": "syntax errors (stray brace, stray tokens, conflict marker, identical unparsable text)",
    "validation": "PROPOSED"
  },
  {
    "destination": "parity.test.ts differentModule",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-3",
    "linked_repairs": [
      "R-7"
    ],
    "probe": "comments after a template or a backtick regex",
    "validation": "PROPOSED"
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-4",
    "linked_repairs": [
      "R-8"
    ],
    "probe": "line comment moved to another declaration",
    "rationale": "Under R-8 the behaviour is stated, not changed."
  },
  {
    "destination": "parity.test.ts differentModule",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-5",
    "linked_repairs": [
      "R-8"
    ],
    "probe": "JSDoc moved (Holmes P3c control)",
    "validation": "PROPOSED"
  },
  {
    "destination": "parity.test.ts run tests",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-6",
    "linked_repairs": [
      "R-2"
    ],
    "probe": "empty outputs (Holmes E3, Moriarty empty-outputs)",
    "validation": "PROPOSED"
  },
  {
    "destination": "parity.test.ts run tests",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-7",
    "linked_repairs": [
      "R-12"
    ],
    "probe": "fewer fixtures than recorded (function-level form)",
    "validation": "PROPOSED"
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-8",
    "probe": "index probe on a clone of the pinned checkout",
    "rationale": "Not hermetic; replay evidence for R-12's count guard."
  },
  {
    "destination": "parity.test.ts command tests",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-9",
    "linked_repairs": [
      "R-5"
    ],
    "probe": "wrong revision exits 2",
    "validation": "PROPOSED"
  },
  {
    "destination": "parity.test.ts command tests",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-10",
    "linked_repairs": [
      "R-5"
    ],
    "probe": "exit 1 with unexpected cases and validation of real output",
    "validation": "PROPOSED"
  },
  {
    "destination": "parity.test.ts command tests",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-11",
    "linked_repairs": [
      "R-5"
    ],
    "probe": "non-repository and unknown argument; missing binary archived",
    "validation": "PROPOSED"
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-12",
    "probe": "mutants cli-exit-ignores-summary and revision-check-removed",
    "rationale": "Calibration for R-5; patches and digests kept with the case."
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-13",
    "probe": "mutants compare-always-matches, comments-not-compared, emitter-appends-declaration, codec-header-comment-changed",
    "rationale": "Calibration evidence that the existing guards hold."
  },
  {
    "destination": "parity.test.ts differentModule",
    "disposition": "MINIMIZE_THEN_PROMOTE",
    "id": "P-14",
    "probe": "array holes; intersection against a union of one",
    "rationale": "Optional: guards the comma and union rules.",
    "validation": "PROPOSED"
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-15",
    "linked_repairs": [
      "R-12"
    ],
    "probe": "stale work directory with a stand-in binary"
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-16",
    "probe": "Holmes's token diff of the 53 matched pairs",
    "rationale": "Independent evidence for the real run; script kept."
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-17",
    "probe": "real runs and count evidence"
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-18",
    "probe": "harmless or documented behaviours (banner text, separators, bare `//`)"
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-19",
    "probe": "Moriarty's quoted-proto, comma-expression-arrow and the mislabelled run-probe scenario",
    "rationale": "Faulty or uninformative, as Moriarty reported; they establish nothing."
  }
]
```

## Coverage matrix

```json
[
  {
    "notes": "The change has none.",
    "row": "Polling or retry loops",
    "status": "INAPPLICABLE"
  },
  {
    "notes": "Output read from the work directory is not tied to this run: F-8 (Moriarty M-A-5, Holmes H-A-5). CI uses a fresh directory.",
    "row": "Saved positive evidence",
    "status": "EXERCISED"
  },
  {
    "notes": "HEAD mismatch refused with exit 2 (both investigators). Index differing from HEAD accepted: F-4 (b). Binary and dirty tree not checked: F-8. The check has no test: F-7.",
    "row": "Identity, switch or readiness decisions",
    "status": "EXERCISED"
  },
  {
    "notes": "Exit 0, 1, 2 as --help states, through `bun run` too; unguarded by tests: F-7. The command prints no recovery commands.",
    "row": "CLI and recovery commands",
    "status": "EXERCISED"
  },
  {
    "notes": "bun test (81 pass) and bun run typecheck pass. Red-first confirmed at be0e164 (RUL-5). `Refs` with what remains is in the pull request body. The Rust hooks and cargo checks were not run; the change touches no Rust.",
    "row": "Repository conventions",
    "status": "EXERCISED in part"
  }
]
```

## Notes

```json
{
  "coverage_limits": [
    "The 53 real matches were verified independently only as token multisets per case (Holmes); positions of tokens in real outputs were not independently compared.",
    "Only hand-written module pairs were tried against the comparison; no generated or fuzzed pairs.",
    "The CI workflow was not executed by the review; its result on this head is read from the job log and check rollup.",
    "`main` of flyingrobots/wesley-typescript has no branch protection and no rulesets (gh api, 2026-12-10), so no check, including `parity`, is required to merge. Pre-existing setting, outside the diff.",
    "The built-in codec's failure to type-check was run for one of the nine custom-scalar fixtures.",
    "The five output schemas typescript/schemas/parity-{case,error,help,schema,summary}.json were not read line by line.",
    "Linux behaviour of the probes was not checked; all probes ran on macOS with bun 1.4.5.",
    "Out of scope: the emitters' own correctness, flyingrobots/wesley-typescript#19, the Rust crates, the Footprint comment.",
    "No formal GitHub review was submitted: the pull request is self-authored (HTTP 422) and formal approval was not authorized. The verdict is in the case comment.",
    "The pull request is a draft."
  ],
  "decision_check": {
    "first_check": "Edition 512cc715: recommendation `revise and recheck`. Decision value CHANGES_REQUIRED held; the path to READY failed (F-9/R-11 under-stated, F-4(b)/R-4 over-stated, one sentence of RUL-6); F-11 and RUL-2 UNRESOLVED. All other IDs held.",
    "incomplete_checks": "The checker did not rerun the mutants or the CLI, index and stale-directory probes (it read the saved files), and observed no red CI job.",
    "recheck": "Edition 00886fd3: recommendation `issue as drafted` after three wording errata (R-12's reproduction claim, R-15's example, the repair links of P-7 and P-8), applied as written in the issued edition (E-5). HOLDS: F-4, F-9, F-12, R-4, R-11, RUL-2, RUL-6, RUL-8, the path to READY and CHANGES_REQUIRED. No FAILS or UNRESOLVED. Basis for the items adopting the checker's own errata: SEQUENTIAL_SELF_CHECK (same checker context continued). evidence/checker/DECISION_RECHECK.md",
    "reviewer_basis": "FRESH_AGENT for the first check; the recheck of the corrected edition continued the same checker context."
  },
  "handling_events": [
    "Moriarty corrected a label in its own probe file with sed, not the Edit tool. No target or checkout file was affected.",
    "Moriarty ran mutants in detached worktrees with its own runner, not scripts/run_mutant.py, as the commission prescribed worktrees. The six worktrees are retained with uncommitted edits."
  ],
  "inquiries": {
    "blind_pass": "Not applicable: no code revision was reviewed only by finding-aware investigators; this is round 1 at the author's head and all three inquiries were fresh.",
    "decision_check": "Fresh agent context. evidence/checker/DECISION_CHECK.md",
    "holmes": "Fresh agent context. evidence/holmes/HOLMES.md",
    "moriarty": "Fresh agent context; six mutants in separate detached worktrees. evidence/moriarty/MORIARTY.md",
    "watson_first": "Fresh agent context; read-only apart from the help command. evidence/watson/WATSON_FIRST.md",
    "watson_recall": "Same Watson context continued. evidence/watson/WATSON_REPAIRS.md"
  },
  "repairs": [
    {
      "acceptance": "The new row fails at 97043b04 and passes after; Holmes's probes/syntax-probes.ts row P1 reports a difference; the real run still exits 0.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "typescript/parity/syntax.ts:41-45: apply the bracket-access rule only when the node has no `?.` token. Add a `differentModule` row for `user.id` against `user?.[\"id\"]`.",
      "findings": [
        "F-1"
      ],
      "id": "R-1",
      "scope": "THIS_CHANGE",
      "type": "CODE, TEST",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "The new test fails first (match, ok true) and passes after; Moriarty's run-probe scenario empty-outputs reports ok false; the real run is unchanged.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "typescript/parity/run.ts:38-39: two modules that are both empty after trimming are not a match; header-only modules still match. Add a run test with both ports returning the empty string.",
      "findings": [
        "F-4"
      ],
      "id": "R-2",
      "scope": "THIS_CHANGE",
      "type": "CODE, TEST",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "The real run's summary shows 53 matched and 22 not lowered; the README line equals the observed output.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "The summary record and the --human summary line give the number of compared pairs apart from the not-lowered cases (typescript/parity/judge.ts:160-173, typescript/schemas/parity-summary.json, typescript/parity/cli.ts:155-158), and README.md:78 quotes the line the run then prints.",
      "findings": [
        "F-4"
      ],
      "id": "R-3",
      "scope": "THIS_CHANGE",
      "type": "CODE, DOC",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "The sentence is true of typescript/parity/judge.ts:142-158.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "README.md:107: say that a fixture which matched and no longer exists at the new revision is not listed, so the fixture counts of the two revisions must be compared by hand.",
      "findings": [
        "F-4"
      ],
      "id": "R-4",
      "scope": "THIS_CHANGE",
      "type": "DOC",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "Moriarty's patches cli-exit-ignores-summary and revision-check-removed (SHA-256 in MORIARTY.md Table 3), each applied in a throwaway worktree, make bun test fail on the exit-status or error-record assertion.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "Tests that run the command as a process: a checkout at another revision exits 2 with one valid error record; a run with an unexpected case exits 1 and every stdout line validates against its published schema; the --human lines. Watson proposes an `--expectations FILE` option so a test can pass the revision check hermetically; another route that satisfies the acceptance check is as good.",
      "findings": [
        "F-7"
      ],
      "id": "R-5",
      "scope": "THIS_CHANGE",
      "type": "TEST, CODE",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "Moriarty's cases stray-closing-brace, stray-tokens-between-statements and conflict-marker report a difference; the real run is unchanged.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "typescript/parity/syntax.ts:114-117: a module with a syntax diagnostic is never the same as anything. Add rows for a stray `}` and stray tokens between declarations.",
      "findings": [
        "F-2"
      ],
      "id": "R-6",
      "scope": "THIS_CHANGE",
      "type": "CODE, TEST",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "Moriarty's cases comment-after-template, comment-after-template-text and comment-after-backtick-regex report a difference; the real run is unchanged.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "typescript/parity/syntax.ts:83-92: collect comments with parser context (comment ranges of the parsed file's tokens), not a raw scan. Add rows for a comment dropped after a template literal with a substitution and after a regex containing a backtick.",
      "findings": [
        "F-3"
      ],
      "id": "R-7",
      "scope": "THIS_CHANGE",
      "type": "CODE, TEST",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "The caption is true of Moriarty's comment-moved case and Holmes's P3, P3b and P3c.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "README.md:96 (Table 1 caption): say that line and block comments are compared as a sequence, in order, and that which declaration a line or block comment sits beside is not compared (a JSDoc comment attached to a declaration or member is positioned). Or compare position in code and keep the sentence.",
      "findings": [
        "F-3"
      ],
      "id": "R-8",
      "scope": "THIS_CHANGE",
      "type": "DOC",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "Each sentence is true of typescript/parity/judge.ts:97-139 and typescript/schemas/parity-expectations.json.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "README.md:98 and Table 2: say that an unlowered schema is in parity only when the fixture is listed in `notLowered`, that an unlisted one fails the check and must be added there, and that the only recordable outcome is `external-refuses` with its exact message: the built-in emitter writes a module and this target does not.",
      "findings": [
        "F-6"
      ],
      "id": "R-9",
      "scope": "THIS_CHANGE",
      "type": "DOC",
      "validation": "PROPOSED"
    },
    {
      "disposition": "FOLLOW_UP",
      "edit": "CHANGELOG.md:10: one sentence that 4 of the 31 declaration matches and 5 of the 22 codec matches are for inputs with no schema types and compare only the header or the fixed prelude.",
      "findings": [
        "F-5"
      ],
      "id": "R-10",
      "scope": "FOLLOW_UP",
      "type": "CHANGELOG",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "Each row is true of typescript/parity/syntax.ts:18,41-74 and of Holmes's probes P6 and P9.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "README.md:83-96 (Table 1): make the rows say what the code ignores: a bare `//` line anywhere in the built-in module (it is in the header comment), any `// ─── … ───` banner, quoted property names and bracket access in every module, and the separator after every member of an interface or object type. Or narrow the code to the rows.",
      "findings": [
        "F-9"
      ],
      "id": "R-11",
      "scope": "THIS_CHANGE",
      "type": "DOC",
      "validation": "PROPOSED"
    },
    {
      "disposition": "FOLLOW_UP",
      "edit": "Remove a stale built-in output before each emit, list fixtures from the commit, record the number of fixtures for the pinned revision and fail when the listed number differs (with the count guard alone Moriarty's reproduction under M-F-5 exits 1; with listing from the commit it lists all 47 and exits 0), and say what the revision check does not cover.",
      "findings": [
        "F-8",
        "F-4"
      ],
      "id": "R-12",
      "scope": "FOLLOW_UP",
      "type": "CODE, TEST, DOC",
      "validation": "PROPOSED"
    },
    {
      "disposition": "FOLLOW_UP",
      "edit": "Upload the work directory when the parity job fails; name the work directory in JSON mode; give the no-IR case its own label.",
      "findings": [
        "F-10"
      ],
      "id": "R-13",
      "scope": "FOLLOW_UP",
      "type": "CI, CODE",
      "validation": "PROPOSED"
    },
    {
      "disposition": "FOLLOW_UP",
      "edit": "The small points listed under F-11.",
      "findings": [
        "F-11"
      ],
      "id": "R-14",
      "scope": "FOLLOW_UP",
      "type": "DOC, TEST",
      "validation": "PROPOSED"
    },
    {
      "acceptance": "bun run typecheck and bun test pass; no `as` other than `as const` remains in the test file.",
      "disposition": "REQUIRED_REPAIR",
      "edit": "typescript/test/parity.test.ts:254: build the mutable copy without a cast (for example an object spread of `structuredClone(expectations)`; a plain assignment of the clone to `Record<string, unknown>` does not compile, evidence/checker/r15-probe.out), and at 294-295 keep the parsed lines `unknown` until a validator has run.",
      "findings": [
        "F-12"
      ],
      "id": "R-15",
      "scope": "THIS_CHANGE",
      "type": "TEST",
      "validation": "PROPOSED"
    }
  ]
}
```

Valid only for the recorded artifacts, environment, and examined scope. Reassess affected claims when these change.
