<!-- case-input-sha256: 361a625963336a1fb07151dc5239e88975131fe792f60803eb80883f58ff2b1f -->

# Case bs-wesley-typescript-pr26-r1-20261210

Decision: READY.

## Case header

```json
{
  "acceptance_criteria": [
    "Issue #19 DoD: a regression test that fails before the fix and passes after; parity check passes with the defect entry removed",
    "Issue #19 2b: accept IR with schemaDirectives; same declarations and codecs as without; no meaning given",
    "Issue #19 scope In/Out respected",
    "Checks in .github/workflows/checks.yml pass",
    "Docs and CHANGELOG claims accurate"
  ],
  "audience": [
    "repository owner (merge decision)",
    "users of the Bun TypeScript target",
    "future maintainers re-vendoring the IR schema"
  ],
  "author_overlap": "None: the front office and investigators did not write the change.",
  "authorized_actions": "Review; post case to PR via file_report.py (evidence branch baker-street/pr-26, one case comment). Not authorized: repairs, commits to PR branch, approving, merging, issue writes. No formal review is submitted (READY would map to APPROVE, which is not authorized).",
  "authorized_tools": "Read, Bash under single-command rules, Write into case directory, detached worktrees",
  "budget": "Bounded review, about 30-45 minutes per investigator",
  "capabilities": "Fresh subagent contexts, separate detached worktrees (not sandboxes), Bun 1.4.5, gh CLI, Wesley 713a6cd0 binary",
  "case_id": "bs-wesley-typescript-pr26-r1-20261210",
  "evidence_locations": "Case directory bs-wesley-typescript-pr26 (evidence/holmes, evidence/watson, evidence/moriarty, evidence/front_office, evidence/checker); published on branch baker-street/pr-26",
  "execution": "Detached worktrees under $TMPDIR/bs-wt26-*; no sandbox; network used only for git ls-remote and gh reads; no deletions",
  "phase": "decision check and issue",
  "plain": true,
  "prior_case": "NONE",
  "requested_decision": "Is PR #26 READY to merge at head 2c10409b82adf2b2e34fa94afe30d5a9cd41589a against issue #19's Definition of Done and scope?",
  "review_basis": "FULL",
  "review_series": "github:flyingrobots/wesley-typescript/pull/26",
  "round": 1,
  "scope": "Full diff base..head (9 files), the code paths it touches, issue #19 DoD and scope, and README/CHANGELOG/PR-body factual claims. Out: unrelated Rust crates, giving schema directives meaning, Wesley code beyond the pinned schema and fixtures.",
  "sealed_basis": {
    "base": "195c8e28080afb63b20026efb6d798813a27e14a",
    "head": "2c10409b82adf2b2e34fa94afe30d5a9cd41589a",
    "merge_base": "195c8e28080afb63b20026efb6d798813a27e14a",
    "toolchain": "bun 1.4.5, bun install --frozen-lockfile",
    "wesley_for_parity": "713a6cd0eee2cf7679d3d77de7baad80008f1822 (clean checkout, built target/release/wesley)"
  },
  "separation": "Holmes, Watson (first deposition) and Moriarty ran as separate fresh subagents concurrently; Watson recall continued the same Watson context; checker is a separate fresh subagent.",
  "target": "flyingrobots/wesley-typescript#26 'fix: accept Wesley IR that carries schemaDirectives' (draft, author flyingrobots), naming issue #19",
  "tier": "standard",
  "timestamp": "2026-12-10 (UTC)",
  "write_directory": "Case directory bs-wesley-typescript-pr26 outside any checkout"
}
```

## Findings reckoning

- CRITICAL: 0
- HIGH: 0
- MODERATE: 0
- LOW: 2
- INFORMATIONAL: 4
- UNKNOWN: 0

## Why READY is withheld

```json
[]
```

## Findings

```json
[
  {
    "basis": [
      "SOURCE"
    ],
    "disposition": "FOLLOW_UP",
    "id": "F-1",
    "mechanism": "CHANGELOG.md L20-21 (Unreleased, Added) still says the program validates 'Wesley 0.4.0-alpha.2 IR'; the README's matching sentence was updated, this one was not. The sentence stays true (the new schema is a superset) and the Fixed entry at L40 in the same section states the new schema, so it is incomplete rather than false.",
    "notes": "No named reader takes a wrong action: the same Unreleased section's Fixed entry gives the current schema. Repair R-1.",
    "severity": "LOW",
    "sources": [
      "repo:CHANGELOG.md#L20-L21@2c10409b82adf2b2e34fa94afe30d5a9cd41589a",
      "evidence/holmes/HOLMES.md H-F-1",
      "evidence/moriarty/MORIARTY.md M-F-1"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "SOURCE",
      "EXECUTED"
    ],
    "disposition": "FOLLOW_UP",
    "id": "F-2",
    "mechanism": "typescript/tools/generate-ir.ts L11-16 sets the generated type of schemaDirectives to DirectiveMap regardless of the vendored schema. A future re-vendored schema that changes that property would leave the generated type and Ajv validation disagreeing, and the CI regeneration check would not notice. Correct today; explained by a code comment; removing the override yields a duplicate DirectiveMap1 (Moriarty M-A-5).",
    "notes": "Latent maintenance hazard only. Repair R-3.",
    "severity": "INFORMATIONAL",
    "sources": [
      "repo:typescript/tools/generate-ir.ts#L11-L16@2c10409b82adf2b2e34fa94afe30d5a9cd41589a",
      "evidence/holmes/HOLMES.md H-F-3",
      "evidence/moriarty/MORIARTY.md M-F-2, M-A-5"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "SOURCE",
      "EXECUTED"
    ],
    "disposition": "ACCEPTED",
    "id": "F-3",
    "mechanism": "The PR vendors the IR schema from unreleased Wesley 713a6cd0 instead of waiting for a Wesley release carrying schemaDirectives. Issue #19 section 3 records no prerequisite and leaves that choice to the owner. Disclosed in README L20-24, CHANGELOG L40 and the PR body; Holmes and Moriarty confirmed no Wesley tag newer than v0.4.0-alpha.2 exists.",
    "notes": "Accepted as within scope because the issue makes it the owner's choice and it is disclosed. This is not a reviewer acceptance on the owner's behalf: the owner makes that choice when merging.",
    "severity": "INFORMATIONAL",
    "sources": [
      "issue flyingrobots/wesley-typescript#19 sections 3 and 6",
      "repo:README.md#L20-L24@2c10409b82adf2b2e34fa94afe30d5a9cd41589a",
      "evidence/holmes/HOLMES.md H-F-2"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "SOURCE",
      "EXECUTED"
    ],
    "disposition": "ACCEPTED",
    "id": "F-4",
    "mechanism": "expectations.json replaces the defect entry with a new 'accepted' entry for test/fixtures/composition/core-ext.graphql in le-binary mode (Timestamp, flyingrobots/wesley#1034). The schemaDirectives refusal had masked the existing custom-scalar class. The DoD asks that parity pass with the defect entry removed; it does.",
    "notes": "The new entry matches the target's actual output and an existing accepted class; it is disclosed in the PR body and CHANGELOG.",
    "severity": "INFORMATIONAL",
    "sources": [
      "repo:typescript/parity/expectations.json@2c10409b82adf2b2e34fa94afe30d5a9cd41589a",
      "evidence/watson/WATSON_FIRST.md W-F-1",
      "evidence/moriarty/MORIARTY.md M-A-6 (control: head code with base expectations exits 1, 10 unexpected)",
      "evidence/holmes/parity-head/"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "SOURCE"
    ],
    "disposition": "FOLLOW_UP",
    "id": "F-5",
    "mechanism": "README L21 and CHANGELOG L40 say the vendored schema is at 'the revision the parity check pins'. The pin (expectations.json L4), the vendored schema bytes and the generator banner (generate-ir.ts L36) are tied only by prose; no check enforces that they agree, so moving the pin without re-vendoring would make the README sentence false.",
    "notes": "Latent; true today. Repair R-2a or R-2b.",
    "severity": "LOW",
    "sources": [
      "repo:README.md#L20-L22@2c10409b82adf2b2e34fa94afe30d5a9cd41589a",
      "repo:typescript/parity/expectations.json#L4@2c10409b82adf2b2e34fa94afe30d5a9cd41589a",
      "evidence/watson/WATSON_FIRST.md W-F-3",
      "evidence/front_office/directive-output-probe.md (git grep)"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "EXECUTED",
      "SOURCE"
    ],
    "disposition": "ACCEPTED",
    "id": "F-6",
    "mechanism": "Watson asked whether README L5 'carries directive metadata' conflicts with L24 'gives them no meaning'. Schema-level directives are not carried into output in any mode tried; operation directives are carried into operation metadata with --operations (models.ts L202, CHANGELOG L27-29), so L5 is accurate and pre-existing; L24 is accurate.",
    "notes": "Withdrawn on the corrected basis in E-1. Optional wording R-4.",
    "severity": "INFORMATIONAL",
    "sources": [
      "evidence/watson/WATSON_FIRST.md W-F-2",
      "evidence/front_office/directive-output-probe.md",
      "evidence/moriarty/MORIARTY.md M-A-7",
      "evidence/watson/WATSON_REPAIRS.md (correction to withdrawal basis)"
    ],
    "status": "WITHDRAWN"
  }
]
```

## Rulings

```json
[
  {
    "id": "RU-1",
    "text": "DoD part 1 (regression test fails before, passes after): HOLDS. Executed by Holmes and Moriarty independently: at test-only commit 9f67064 both new tests fail with 'data must NOT have additional properties'; at head bun test 105 pass, 0 fail. Moriarty's mutants schema-omits-schema-directives and schema-directives-accept-anything are killed by the new tests."
  },
  {
    "id": "RU-2",
    "text": "DoD part 2 (parity passes with the defect entry removed): HOLDS. Executed by Holmes and Moriarty at Wesley 713a6cd0: exit 0, '47 fixtures, 94 cases: 62 matched, 22 not lowered, 10 accepted, 0 known defects, 0 unexpected.' Holmes's mutant with the old schema restored exits 1 with 10 unexpected."
  },
  {
    "id": "RU-3",
    "text": "Scope In met: vendored schema is byte-identical to Wesley 713a6cd0 schemas/ir.schema.json and differs from v0.4.0-alpha.2 only by schemaDirectives; generated ir.ts regenerates with no drift; defect entry removed. Scope Out respected: no output change from schema directives (tests, Moriarty M-A-7, front-office probe)."
  },
  {
    "id": "RU-4",
    "text": "bun run typecheck clean at head (Holmes, Moriarty). CI rust/typescript/parity jobs SUCCESS at head as REPORTED by GitHub; the Rust job was not re-run in this case (no Rust file changed)."
  },
  {
    "id": "RU-5",
    "text": "README and CHANGELOG counts (36 declarations, 26 codecs, 62 matched, 10 accepted, 'two of its 10 case lines') match executed parity output (Holmes H-C-*, Moriarty M-A-6)."
  },
  {
    "id": "RU-6",
    "text": "Handling event: Holmes ran 'wesley --help' from the user's Wesley checkout, which wrote a git-ignored receipt under its .parley-vous/receipts/. Left in place per rules; no product effect."
  },
  {
    "id": "RU-8",
    "text": "Batched follow-ups (all PROPOSED, scope FOLLOW_UP, none required for READY; full records in evidence/watson/WATSON_REPAIRS.md): R-1 (F-1, CHANGELOG) change CHANGELOG L20 'validates Wesley 0.4.0-alpha.2 IR' to 'validates Wesley IR'. R-2a (F-5, DOC) reword README L20-21 or add re-vendoring steps for when the parity pin moves; R-2b (F-5, CI, alternative) have the parity job compare typescript/schemas/ir.schema.json byte for byte with wesley/schemas/ir.schema.json at the pin (the job checks Wesley out at wesley/). R-3 (F-2, CODE) make generate-ir.ts fail unless schemaDirectives still refers to #/definitions/DirectiveMap. R-4 (F-6, DOC, optional) README L24: 'validates schema-level directives and leaves them out of its output'."
  },
  {
    "id": "RU-9",
    "text": "Decision check by a fresh agent (evidence/checker/DECISION_CHECK.md): every obligation, reassurance, finding disposition, probe disposition and the READY draft HOLD; recommendation issue as drafted. Its proposed corrections X-1..X-4 were applied after the check as errata E-2, E-3, a coverage row and RU-8; none changes a finding, disposition or the decision."
  },
  {
    "id": "RU-7",
    "text": "Fresh blind code pass not required: no code revision was reviewed only by finding-aware investigators (no repairs made; initial investigators were blind to each other)."
  }
]
```

## Path to READY

```json
[]
```

## Batched follow-ups

```json
[
  "F-1",
  "F-2",
  "F-5"
]
```

## Probe triage

```json
[
  {
    "disposition": "RETAIN_IN_SPECIALIZED_SUITE",
    "id": "P-7",
    "origin": "Holmes and Moriarty byte comparison of vendored schema vs Wesley 713a6cd0 schemas/ir.schema.json",
    "validation": "PROPOSED (parity CI job), linked to R-2b"
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-9",
    "origin": "Moriarty p1-mixed probe schema (invalid setup)",
    "validation": "Faulty probe; no conclusion drawn"
  },
  {
    "disposition": "ARCHIVE",
    "id": "P-1..P-6, P-8, P-10..P-12",
    "origin": "Red/green test runs, parity runs and controls, mutants, generator override probe, Ajv strict probe, extra IR-shape probe, front-office directive probe",
    "validation": "Investigative evidence; the maintained regression tests already express the contract"
  }
]
```

## Coverage matrix

```json
[
  {
    "area": "Stateful code review",
    "status": "N/A: no polling, saved evidence, identity/readiness decisions or recovery commands in the change"
  },
  {
    "area": "Wesley revisions",
    "status": "Only 713a6cd0, its 47 fixtures, and one extra hand-written schema (Moriarty)"
  },
  {
    "area": "Rust CI job",
    "status": "REPORTED only, not re-run"
  },
  {
    "area": "CI platform (Linux) and browser bundle",
    "status": "Not reproduced"
  },
  {
    "area": "Mutant records",
    "status": "Run in hand-made worktrees, not via run_mutant.py; patches and outputs kept under evidence/moriarty/mutants/ and evidence/holmes/"
  },
  {
    "area": "Issue #19 comment",
    "status": "Not read by Watson; read by the checker: a CodeRabbit auto-generated notice with nothing on scope or DoD (X-3). Closed."
  },
  {
    "area": "Decision-critical reruns",
    "status": "Checker re-ran the red run at 9f67064, bun test, typecheck, generate:ir and parity at head itself (not blind: after reading testimony); parity stdout saved at evidence/checker/parity-head.stdout.txt"
  }
]
```

## Notes

```json
"READY within the examined scope. Merge still needs the owner: the PR is a draft, the owner chooses under issue #19 section 3 whether to vendor the unreleased Wesley 713a6cd0 schema now (F-3), and this case posts no approval. Valid only for the recorded artifacts, environment, and examined scope. Reassess affected claims when these change."
```

Valid only for the recorded artifacts, environment, and examined scope. Reassess affected claims when these change.
