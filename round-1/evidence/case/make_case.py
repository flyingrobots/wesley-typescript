"""Write case.json for bs-wts-18-r1 from the prepared header and the adjudicated record."""
import json
import os
import sys

case_dir = sys.argv[1]
checker = len(sys.argv) > 2 and sys.argv[2] == "checked"
tmp = os.environ["TMPDIR"].rstrip("/")


def expand(value):
    if isinstance(value, str):
        return value.replace("$TMPDIR", tmp)
    if isinstance(value, list):
        return [expand(item) for item in value]
    if isinstance(value, dict):
        return {key: expand(item) for key, item in value.items()}
    return value


header = expand(json.load(open(os.path.join(case_dir, "header-prepared.json"))))
header["phase"] = "Front office: reconciliation, decision check and issue"
header["write_directory"] = case_dir
header["separation"] += (
    " Actual: Holmes, Watson (first deposition) and Moriarty each ran in a fresh agent context, concurrently."
    " Watson's recall continued the same Watson context. The decision check ran in a fresh agent context."
    " The front office read the source and the pull request's comments (including the author's own account) before reconciling."
)

H = "evidence/holmes/HOLMES.md"
M = "evidence/moriarty/MORIARTY.md"
W = "evidence/watson/WATSON_FIRST.md"
WR = "evidence/watson/WATSON_REPAIRS.md"


def finding(fid, mechanism, severity, disposition, basis, sources, raised_by, **more):
    record = {
        "id": fid,
        "mechanism": mechanism,
        "severity": severity,
        "status": "CONFIRMED",
        "basis": basis,
        "sources": sources,
        "disposition": disposition,
        "raised_by": raised_by,
        "origin": "INTRODUCED",
        "intentionality": "UNKNOWN",
    }
    record.update(more)
    return record


findings = [
    finding(
        "F-1",
        "compareModules treats `v?.[\"id\"]` as `v.id`: the bracket-access rule drops the `?.` token. One throws on undefined, the other does not, and the check reports a match.",
        "MODERATE", "REQUIRED_REPAIR", ["EXECUTED", "SOURCE"],
        ["typescript/parity/syntax.ts:41-47", "README.md:96", H + " H-F-1 (P1); evidence/holmes/syntax-probes.out", M + " M-F-1; evidence/moriarty/probes/compare-probe.out.jsonl case optional-bracket-access"],
        "holmes",
        impact="An emitter prints an optional bracket access where the other prints a plain access -> the owner and the parity job see a match -> codecs that behave differently on a missing value are accepted as parity before the built-in emitters are removed (flyingrobots/wesley#882).",
        prevalence="Not present at the pin: no emitted file contains `?.`.",
        disclosure="UNDISCLOSED to README readers; README.md:96 states the opposite.",
        decision_relevance="Acceptance criterion 1; question 1 of the requested decision.",
        repairs=["R-1"],
        mapping="H-F-1 (P1), M-F-1",
    ),
    finding(
        "F-2",
        "Parse diagnostics are never read, so stray top-level tokens and conflict markers belong to no statement: a module that does not compile matches one that does, and identical unparsable text matches.",
        "LOW", "REQUIRED_REPAIR", ["EXECUTED", "SOURCE"],
        ["typescript/parity/syntax.ts:1-3", "typescript/parity/syntax.ts:114-117", "README.md:96", M + " M-F-3; compare-probe cases stray-closing-brace, stray-tokens-between-statements, conflict-marker", H + " H-F-1 (P12)"],
        "moriarty",
        impact="The built-in emitter (hand-written strings) prints stray tokens -> the check reports parity between a module that compiles and one that does not.",
        prevalence="Not at the pin: none of the 125 emitted files has a syntax diagnostic (evidence/checker/repair-claims-probe.out). This target prints through the compiler printer, so the exposed side is the built-in emitter.",
        disclosure="UNDISCLOSED; syntax.ts:1-3 says anything else is a difference.",
        decision_relevance="Acceptance criteria 1 and 3.",
        repairs=["R-6"],
        mapping="M-F-3, H-F-1 (P12)",
    ),
    finding(
        "F-3",
        "Comments are compared as one flat list apart from the tokens, so a `//` comment moved to another declaration matches (even `// @ts-expect-error`). And commentsOf scans without parser context, so comments after a template literal with a substitution, or after a regex containing a backtick, are not compared at all.",
        "LOW", "REQUIRED_REPAIR", ["EXECUTED", "SOURCE"],
        ["typescript/parity/syntax.ts:83-92", "typescript/parity/syntax.ts:118-129", "README.md:96", M + " M-F-2, M-F-4; compare-probe cases comment-after-template, comment-after-template-text, comment-after-backtick-regex, comment-moved", H + " H-F-1 (P3, P3b, P5)", W + " W-F-4"],
        "moriarty",
        impact="An emitter prints a template literal with a substitution -> every later comment stops being compared, against README.md:96. A moved line comment is reported as parity; the README does not say position is ignored.",
        prevalence="Not at the pin: no output contains a backtick, and no non-banner comment sits after the first statement of any matched module (evidence/checker/comment-position-probe.out).",
        disclosure="UNDISCLOSED.",
        decision_relevance="Acceptance criteria 1 and 3.",
        repairs=["R-7", "R-8"],
        mapping="M-F-2, M-F-4, H-F-1 (P3, P3b, P5), W-F-4",
    ),
    finding(
        "F-4",
        "A passing run neither bounds nor shows how many module pairs were compared. (a) Two empty modules match and the run is ok. (b) Fixtures expected to match are named nowhere, so their absence is not noticed: with 22 fixtures removed from the index and HEAD at the pin, the real command exits 0 having compared 9 pairs, not 53. (c) The summary counts the 22 not-lowered cases inside `75 in parity`.",
        "MODERATE", "REQUIRED_REPAIR", ["EXECUTED", "SOURCE"],
        ["typescript/parity/run.ts:38-39", "typescript/parity/judge.ts:142-158", "typescript/parity/judge.ts:168-172", "typescript/parity/cli.ts:119", "typescript/parity/cli.ts:156", "README.md:78", "README.md:107", M + " M-F-5, M-F-7; evidence/moriarty/index-probe/stdout.txt; probes/run-probe.out.jsonl", H + " H-F-2; syntax-probes.out rows E1, E3", W + " W-F-3"],
        "moriarty",
        impact="The index differs from HEAD, or a later pinned revision drops fixtures that matched, or both emitters print nothing -> the job stays green on fewer or no comparisons -> the owner reads green, or `75 in parity`, as the full comparison of 75 pairs. 53 pairs are compared at the pin.",
        prevalence="Not triggered in CI today (fresh checkout at a fixed commit; no empty module at the pin). With the committed expectations the floor for (b) is 9 compared pairs, not 0, and its only executed trigger is an index that differs from HEAD, which is F-8's local-run condition.",
        disclosure="(c) is DISCLOSED in README.md:98 and CHANGELOG.md:10 but not in the output; (a) and (b) are UNDISCLOSED.",
        decision_relevance="(a) breaks acceptance criterion 2, which names empty outputs. (c) meets adverse-consequence rule (b): the owner reads `75 in parity` in the job log as 75 compared pairs. (b) is required only as wording: README.md:107 says the check lists every case whose outcome changed, which is false for a matching fixture a new revision removes (criterion 3); a guard on the fixture count is a follow-up (R-12), as the decision check ruled (E-2).",
        repairs=["R-2", "R-3", "R-4", "R-12"],
        mapping="M-F-5, M-F-7, H-F-2, W-F-3",
    ),
    finding(
        "F-5",
        "The counts `31 of the 36` and `22` include 4 declaration matches that compare only a 41-byte header comment (operation documents with zero IR types) and 5 codec matches that compare only the fixed runtime prelude. The counts are literally true; the matches are correct.",
        "LOW", "FOLLOW_UP", ["EXECUTED"],
        ["CHANGELOG.md:10", H + " H-F-3; evidence/holmes/zero-statement-matches.out, ir-type-counts.out", M + " M-F-7 (real-run observation)"],
        "holmes",
        impact="A reader counts 9 of the 53 matched cases as evidence of matching generated code when they carry no schema-derived code.",
        prevalence="9 of 53 matched cases at the pin.",
        disclosure="UNDISCLOSED.",
        decision_relevance="Does not prevent the scoped decision: the stated counts are true of the run. Qualifies how much rests on them.",
        repairs=["R-10"],
        mapping="H-F-3, M-F-7",
    ),
    finding(
        "F-6",
        "README.md:98 says a case is in parity `when Wesley refuses to lower the schema`; the code requires the fixture to be listed in `notLowered`, which the README never names, otherwise the case is unexpected. The same paragraph and Table 2 imply any intentional difference can be recorded as accepted; the expectations schema records only `external-refuses`.",
        "LOW", "REQUIRED_REPAIR", ["SOURCE", "EXECUTED"],
        ["README.md:98", "README.md:100-105", "typescript/parity/judge.ts:135-138", "typescript/schemas/parity-expectations.json:76-78", H + " H-F-4; evidence/holmes/cli-probes/c4h-bin-false-human.out", W + " W-F-1, W-F-2"],
        "holmes",
        impact="A contributor moving the pin meets a new schema Wesley refuses -> the check fails with unexpected -> the README tells them that outcome is parity and gives no instruction to list it.",
        prevalence="Every revision bump that adds a schema Wesley refuses.",
        disclosure="UNDISCLOSED.",
        decision_relevance="Acceptance criterion 3: a README claim false of the code; question 2.",
        repairs=["R-9"],
        mapping="H-F-4, W-F-1, W-F-2",
    ),
    finding(
        "F-7",
        "No test runs the command past argument handling. The exit status, the revision check, the process adapter and the human output are unguarded: mutants cli-exit-ignores-summary and revision-check-removed pass all 81 tests, and the first exits 0 with 72 unexpected cases. Case and summary records are validated against their schemas only from in-memory ports, not from the command's real output.",
        "MODERATE", "REQUIRED_REPAIR", ["EXECUTED", "SOURCE"],
        ["typescript/parity/cli.ts:107-201", "typescript/test/parity.test.ts:279-327", M + " M-F-8; evidence/moriarty/mutants/cli-exit-ignores-summary, revision-check-removed", H + " H-F-5"],
        "moriarty",
        impact="The exit wiring or the revision check regresses -> bun test stays green and the parity job reports success with unexpected cases, or runs against any revision.",
        prevalence="At the sealed head the wiring is correct (exit 0, 1, 2 observed by hand by two investigators).",
        disclosure="Partly DISCLOSED: the pull request body says the command-line tests were not written red first.",
        decision_relevance="Acceptance criterion 5: TESTING_STANDARDS.md rules 1 and 2 (the CLI is a contract boundary; exit codes are outcomes), CLI_OUTPUT.md `Assert that real output from every command validates`. Question 3.",
        repairs=["R-5"],
        mapping="M-F-8, H-F-5",
        severity_note="Holmes rated LOW (the paths behave correctly by hand); Moriarty MODERATE (two surviving mutants). Judged by impact if triggered: MODERATE.",
    ),
    finding(
        "F-8",
        "The run's identity check covers the checkout's HEAD only, not the binary, the index or a modified tree; and with a reused --work-dir a wesley that exits 0 without writing is judged on the earlier run's files.",
        "LOW", "FOLLOW_UP", ["EXECUTED", "SOURCE"],
        ["typescript/parity/cli.ts:134-137", "typescript/parity/cli.ts:188-194", M + " M-F-6; evidence/moriarty/stale-probe", H + " H-F-6, H-A-5", W + " W-F-5"],
        "moriarty",
        impact="A local run with a stale binary, edited fixtures or a reused work directory is labelled with the pinned revision.",
        prevalence="Trigger hypothetical; CI is unaffected (fresh checkout, fresh build, fresh directory).",
        disclosure="UNDISCLOSED.",
        decision_relevance="Does not prevent the decision: local runs only, no known real trigger.",
        repairs=["R-12"],
        mapping="M-F-6, H-F-6, W-F-5",
    ),
    finding(
        "F-9",
        "README Table 1 is narrower than the code in ways with no effect on meaning: a bare `//` is ignored anywhere, quoted names and bracket access are ignored in every module, the separator after every member is ignored, and the banner pattern accepts any text.",
        "LOW", "REQUIRED_REPAIR", ["EXECUTED", "SOURCE"],
        ["README.md:83", "README.md:94", "README.md:85-96", "typescript/parity/syntax.ts:18", "typescript/parity/syntax.ts:41-74", H + " H-F-1 (P6, P9), H-F-7", M + " M-A-11", W + " W-F-4", "evidence/checker/DECISION_CHECK.md; syntax-probes.rerun.out rows P6, P9"],
        "holmes",
        impact="A reader takes `ignores only the spellings in Table 1` (README.md:83) as the bound on what a match can hide; the code ignores more. README.md:94 places the bare `//` line before each codec section, while in all 36 built-in codec modules at the pin it is line 3 of the header comment (the CHANGELOG says so correctly).",
        prevalence="The bare `//` header line occurs in every built-in codec module of the real run.",
        disclosure="UNDISCLOSED in the README.",
        decision_relevance="Acceptance criteria 1 and 3: a match for differences the README does not list, and a README sentence false of the code and of the real run. Raised from INFORMATIONAL by the decision check (E-1).",
        repairs=["R-11"],
        mapping="H-F-1 (P6, P9), H-F-7, M-A-11, W-F-4",
    ),
    finding(
        "F-10",
        "A red CI job is hard to diagnose: the work directory is printed only with --human, CI uploads no outputs, and a case where Wesley produced no IR but the built-in emitter ran is labelled external-refuses although this target never ran.",
        "LOW", "FOLLOW_UP", ["SOURCE"],
        ["typescript/parity/cli.ts:157", "typescript/parity/cli.ts:186", "typescript/parity/run.ts:29-31", ".github/workflows/checks.yml:79", W + " W-F-6, W-F-9"],
        "watson",
        impact="A maintainer facing a red job cannot retrieve the two modules and may look for the fault in the wrong repository.",
        decision_relevance="Does not prevent the decision.",
        repairs=["R-13"],
        mapping="W-F-6, W-F-9",
    ),
    finding(
        "F-11",
        "Small points: `9 accepted` cases against three changelog bullets and no instruction that a new accepted entry needs a changelog line; Listing 1's warning follows the command that detaches the checkout; the defect message does not name schemaDirectives.",
        "INFORMATIONAL", "FOLLOW_UP", ["SOURCE"],
        ["README.md:66-71", "README.md:102", "CHANGELOG.md:10-13", "typescript/parity/expectations.json:65", W + " W-F-7, W-F-8", H + " H-F-7"],
        "watson",
        impact="None identified beyond reader friction.",
        decision_relevance="None.",
        repairs=["R-14"],
        mapping="W-F-7, W-F-8, H-F-7",
    ),
    finding(
        "F-12",
        "typescript/test/parity.test.ts:254 casts `JSON.parse(...)` with an unchecked `as Record<string, unknown>`, and parity.test.ts:294-295 types `JSON.parse` output by annotation without validating it. TYPESCRIPT.md: `No unchecked as casts` and `unknown belongs at the edges`.",
        "LOW", "REQUIRED_REPAIR", ["SOURCE"],
        ["typescript/test/parity.test.ts:254", "typescript/test/parity.test.ts:294-295", H + " H-F-7", "evidence/checker/DECISION_CHECK.md"],
        "holmes",
        impact="No wrong result is known: the cast widens a clone of a typed constant in a test helper. The code breaks the owner's TypeScript standard in its letter.",
        prevalence="Two places, both in the test file.",
        disclosure="UNDISCLOSED.",
        decision_relevance="Acceptance criterion 5 names TYPESCRIPT.md. Split from F-11 after the decision check asked for a ruling (E-3): required, because a reviewer cannot accept an exception to the owner's standard on the owner's behalf. The owner may accept it instead.",
        repairs=["R-15"],
        mapping="H-F-7 (first point)",
    ),
]

repairs = [
    {"id": "R-1", "findings": ["F-1"], "type": "CODE, TEST", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "typescript/parity/syntax.ts:41-45: apply the bracket-access rule only when the node has no `?.` token. Add a `differentModule` row for `user.id` against `user?.[\"id\"]`.",
     "acceptance": "The new row fails at 97043b04 and passes after; Holmes's probes/syntax-probes.ts row P1 reports a difference; the real run still exits 0."},
    {"id": "R-2", "findings": ["F-4"], "type": "CODE, TEST", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "typescript/parity/run.ts:38-39: two modules that are both empty after trimming are not a match; header-only modules still match. Add a run test with both ports returning the empty string.",
     "acceptance": "The new test fails first (match, ok true) and passes after; Moriarty's run-probe scenario empty-outputs reports ok false; the real run is unchanged."},
    {"id": "R-3", "findings": ["F-4"], "type": "CODE, DOC", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "The summary record and the --human summary line give the number of compared pairs apart from the not-lowered cases (typescript/parity/judge.ts:160-173, typescript/schemas/parity-summary.json, typescript/parity/cli.ts:155-158), and README.md:78 quotes the line the run then prints.",
     "acceptance": "The real run's summary shows 53 matched and 22 not lowered; the README line equals the observed output."},
    {"id": "R-4", "findings": ["F-4"], "type": "DOC", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "README.md:107: say that a fixture which matched and no longer exists at the new revision is not listed, so the fixture counts of the two revisions must be compared by hand.",
     "acceptance": "The sentence is true of typescript/parity/judge.ts:142-158."},
    {"id": "R-5", "findings": ["F-7"], "type": "TEST, CODE", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "Tests that run the command as a process: a checkout at another revision exits 2 with one valid error record; a run with an unexpected case exits 1 and every stdout line validates against its published schema; the --human lines. Watson proposes an `--expectations FILE` option so a test can pass the revision check hermetically; another route that satisfies the acceptance check is as good.",
     "acceptance": "Moriarty's patches cli-exit-ignores-summary and revision-check-removed (SHA-256 in MORIARTY.md Table 3), each applied in a throwaway worktree, make bun test fail on the exit-status or error-record assertion."},
    {"id": "R-6", "findings": ["F-2"], "type": "CODE, TEST", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "typescript/parity/syntax.ts:114-117: a module with a syntax diagnostic is never the same as anything. Add rows for a stray `}` and stray tokens between declarations.",
     "acceptance": "Moriarty's cases stray-closing-brace, stray-tokens-between-statements and conflict-marker report a difference; the real run is unchanged."},
    {"id": "R-7", "findings": ["F-3"], "type": "CODE, TEST", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "typescript/parity/syntax.ts:83-92: collect comments with parser context (comment ranges of the parsed file's tokens), not a raw scan. Add rows for a comment dropped after a template literal with a substitution and after a regex containing a backtick.",
     "acceptance": "Moriarty's cases comment-after-template, comment-after-template-text and comment-after-backtick-regex report a difference; the real run is unchanged."},
    {"id": "R-8", "findings": ["F-3"], "type": "DOC", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "README.md:96 (Table 1 caption): say that line and block comments are compared as a sequence, in order, and that which declaration a line or block comment sits beside is not compared (a JSDoc comment attached to a declaration or member is positioned). Or compare position in code and keep the sentence.",
     "acceptance": "The caption is true of Moriarty's comment-moved case and Holmes's P3, P3b and P3c."},
    {"id": "R-9", "findings": ["F-6"], "type": "DOC", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "README.md:98 and Table 2: say that an unlowered schema is in parity only when the fixture is listed in `notLowered`, that an unlisted one fails the check and must be added there, and that the only recordable outcome is `external-refuses` with its exact message: the built-in emitter writes a module and this target does not.",
     "acceptance": "Each sentence is true of typescript/parity/judge.ts:97-139 and typescript/schemas/parity-expectations.json."},
    {"id": "R-10", "findings": ["F-5"], "type": "CHANGELOG", "scope": "FOLLOW_UP", "disposition": "FOLLOW_UP", "validation": "PROPOSED",
     "edit": "CHANGELOG.md:10: one sentence that 4 of the 31 declaration matches and 5 of the 22 codec matches are for inputs with no schema types and compare only the header or the fixed prelude."},
    {"id": "R-11", "findings": ["F-9"], "type": "DOC", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "README.md:83-96 (Table 1): make the rows say what the code ignores: a bare `//` line anywhere in the built-in module (it is in the header comment), any `// ─── … ───` banner, quoted property names and bracket access in every module, and the separator after every member of an interface or object type. Or narrow the code to the rows.",
     "acceptance": "Each row is true of typescript/parity/syntax.ts:18,41-74 and of Holmes's probes P6 and P9."},
    {"id": "R-12", "findings": ["F-8", "F-4"], "type": "CODE, TEST, DOC", "scope": "FOLLOW_UP", "disposition": "FOLLOW_UP", "validation": "PROPOSED",
     "edit": "Remove a stale built-in output before each emit, list fixtures from the commit, record the number of fixtures for the pinned revision and fail when the listed number differs (with the count guard alone Moriarty's reproduction under M-F-5 exits 1; with listing from the commit it lists all 47 and exits 0), and say what the revision check does not cover."},
    {"id": "R-13", "findings": ["F-10"], "type": "CI, CODE", "scope": "FOLLOW_UP", "disposition": "FOLLOW_UP", "validation": "PROPOSED",
     "edit": "Upload the work directory when the parity job fails; name the work directory in JSON mode; give the no-IR case its own label."},
    {"id": "R-14", "findings": ["F-11"], "type": "DOC, TEST", "scope": "FOLLOW_UP", "disposition": "FOLLOW_UP", "validation": "PROPOSED",
     "edit": "The small points listed under F-11."},
    {"id": "R-15", "findings": ["F-12"], "type": "TEST", "scope": "THIS_CHANGE", "disposition": "REQUIRED_REPAIR", "validation": "PROPOSED",
     "edit": "typescript/test/parity.test.ts:254: build the mutable copy without a cast (for example an object spread of `structuredClone(expectations)`; a plain assignment of the clone to `Record<string, unknown>` does not compile, evidence/checker/r15-probe.out), and at 294-295 keep the parsed lines `unknown` until a validator has run.",
     "acceptance": "bun run typecheck and bun test pass; no `as` other than `as const` remains in the test file."},
]

rulings = [
    {"id": "RUL-1", "subject": "F-7 severity", "ruling": "MODERATE. Holmes rated LOW because the paths behave correctly by hand; Moriarty MODERATE from two surviving mutants. Severity is judged by impact if triggered: a green gate with unexpected cases."},
    {"id": "RUL-2", "subject": "F-4 composition", "ruling": "H-F-2 (MODERATE) and M-F-7 (LOW) on empty modules are merged with M-F-5 and W-F-3 into F-4, MODERATE on part (a), judged by impact if triggered: a case counted in parity with nothing compared, against criterion 2 (Holmes rated it MODERATE, Moriarty LOW), and on part (c). Part (b) alone would be LOW with F-8. Restated after the decision check (E-2)."},
    {"id": "RUL-3", "subject": "F-3 repairs", "ruling": "Watson's recall splits F-3: the scanner part needs code (R-7); the position part is resolved by wording (R-8) because README.md:96 already says only `in the same order`. Adopted."},
    {"id": "RUL-4", "subject": "M-F-9", "ruling": "Not a finding. A check whose expected state is `all match` cannot notice a comparison broken towards match from its real run; the unit pairs are the guard. Recorded as a coverage note; the pairs lack the inputs of F-1 to F-3, which R-1, R-6 and R-7 add."},
    {"id": "RUL-5", "subject": "H-C-20 tests written first", "ruling": "SUPPORTED, EXECUTED by the front office: at be0e164bcd9a47cee64e6d56938a75ab5f26db9c, `bun test typescript/test/parity.test.ts` exits 1 with 0 pass, 59 fail (evidence/front-office/red-commit-bun-test.out). 56 of the 59 failures are the stubs' `not implemented` throws and 3 are `toThrow` assertions; four command-line tests arrived with the green commit, as the pull request body says."},
    {"id": "RUL-6", "subject": "What holds", "ruling": "Every count in the README, CHANGELOG and pull request body reproduces in two independent real runs at Wesley 713a6cd0 (47 fixtures, 94 cases, 75 parity, 9 accepted, 10 defects, 0 unexpected, exit 0). Holmes's independent token diff of all 53 matched pairs found only Table 1 token classes. No output at the pin contains `?.` or a backtick, none has a syntax diagnostic, and no non-banner comment sits after the first statement of any matched module (evidence/checker/repair-claims-probe.out, comment-position-probe.out), so F-1 to F-3 are not triggered today. The CI job ran on the merge commit of this head into the base, on its passing path only; it checked out Wesley at the pin, ran the command and printed the same summary (evidence/front-office/ci-parity-job.log, run 48484862123). Emitter mutants turn the real run red (exit 1); comparison mutants turn the unit tests red. Exit 2 on a wrong revision, a missing binary and a non-repository; exit 1 with a binary that runs nothing. Not reproduced: the pull request body's cargo rows and the author's three mutants."},
    {"id": "RUL-7", "subject": "F-5 disposition", "ruling": "FOLLOW_UP. Watson would include its one sentence in this change; the counts are true as written, so it is not required."},
]

probe_triage = [
    {"id": "P-1", "probe": "optional bracket access (Moriarty compare-probe, Holmes P1)", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "typescript/test/parity.test.ts differentModule", "linked_repairs": ["R-1"], "validation": "PROPOSED"},
    {"id": "P-2", "probe": "syntax errors (stray brace, stray tokens, conflict marker, identical unparsable text)", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "parity.test.ts differentModule", "linked_repairs": ["R-6"], "validation": "PROPOSED"},
    {"id": "P-3", "probe": "comments after a template or a backtick regex", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "parity.test.ts differentModule", "linked_repairs": ["R-7"], "validation": "PROPOSED"},
    {"id": "P-4", "probe": "line comment moved to another declaration", "disposition": "ARCHIVE", "rationale": "Under R-8 the behaviour is stated, not changed.", "linked_repairs": ["R-8"]},
    {"id": "P-5", "probe": "JSDoc moved (Holmes P3c control)", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "parity.test.ts differentModule", "linked_repairs": ["R-8"], "validation": "PROPOSED"},
    {"id": "P-6", "probe": "empty outputs (Holmes E3, Moriarty empty-outputs)", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "parity.test.ts run tests", "linked_repairs": ["R-2"], "validation": "PROPOSED"},
    {"id": "P-7", "probe": "fewer fixtures than recorded (function-level form)", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "parity.test.ts run tests", "linked_repairs": ["R-12"], "validation": "PROPOSED"},
    {"id": "P-8", "probe": "index probe on a clone of the pinned checkout", "disposition": "ARCHIVE", "rationale": "Not hermetic; replay evidence for R-12's count guard."},
    {"id": "P-9", "probe": "wrong revision exits 2", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "parity.test.ts command tests", "linked_repairs": ["R-5"], "validation": "PROPOSED"},
    {"id": "P-10", "probe": "exit 1 with unexpected cases and validation of real output", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "parity.test.ts command tests", "linked_repairs": ["R-5"], "validation": "PROPOSED"},
    {"id": "P-11", "probe": "non-repository and unknown argument; missing binary archived", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "parity.test.ts command tests", "linked_repairs": ["R-5"], "validation": "PROPOSED"},
    {"id": "P-12", "probe": "mutants cli-exit-ignores-summary and revision-check-removed", "disposition": "ARCHIVE", "rationale": "Calibration for R-5; patches and digests kept with the case."},
    {"id": "P-13", "probe": "mutants compare-always-matches, comments-not-compared, emitter-appends-declaration, codec-header-comment-changed", "disposition": "ARCHIVE", "rationale": "Calibration evidence that the existing guards hold."},
    {"id": "P-14", "probe": "array holes; intersection against a union of one", "disposition": "MINIMIZE_THEN_PROMOTE", "destination": "parity.test.ts differentModule", "validation": "PROPOSED", "rationale": "Optional: guards the comma and union rules."},
    {"id": "P-15", "probe": "stale work directory with a stand-in binary", "disposition": "ARCHIVE", "linked_repairs": ["R-12"]},
    {"id": "P-16", "probe": "Holmes's token diff of the 53 matched pairs", "disposition": "ARCHIVE", "rationale": "Independent evidence for the real run; script kept."},
    {"id": "P-17", "probe": "real runs and count evidence", "disposition": "ARCHIVE"},
    {"id": "P-18", "probe": "harmless or documented behaviours (banner text, separators, bare `//`)", "disposition": "ARCHIVE"},
    {"id": "P-19", "probe": "Moriarty's quoted-proto, comma-expression-arrow and the mislabelled run-probe scenario", "disposition": "ARCHIVE", "rationale": "Faulty or uninformative, as Moriarty reported; they establish nothing."},
]

coverage_matrix = [
    {"row": "Polling or retry loops", "status": "INAPPLICABLE", "notes": "The change has none."},
    {"row": "Saved positive evidence", "status": "EXERCISED", "notes": "Output read from the work directory is not tied to this run: F-8 (Moriarty M-A-5, Holmes H-A-5). CI uses a fresh directory."},
    {"row": "Identity, switch or readiness decisions", "status": "EXERCISED", "notes": "HEAD mismatch refused with exit 2 (both investigators). Index differing from HEAD accepted: F-4 (b). Binary and dirty tree not checked: F-8. The check has no test: F-7."},
    {"row": "CLI and recovery commands", "status": "EXERCISED", "notes": "Exit 0, 1, 2 as --help states, through `bun run` too; unguarded by tests: F-7. The command prints no recovery commands."},
    {"row": "Repository conventions", "status": "EXERCISED in part", "notes": "bun test (81 pass) and bun run typecheck pass. Red-first confirmed at be0e164 (RUL-5). `Refs` with what remains is in the pull request body. The Rust hooks and cargo checks were not run; the change touches no Rust."},
]

notes = {
    "repairs": repairs,
    "inquiries": {
        "holmes": "Fresh agent context. " + H,
        "watson_first": "Fresh agent context; read-only apart from the help command. " + W,
        "moriarty": "Fresh agent context; six mutants in separate detached worktrees. " + M,
        "watson_recall": "Same Watson context continued. " + WR,
        "decision_check": "PENDING" if not checker else "Fresh agent context. evidence/checker/DECISION_CHECK.md",
        "blind_pass": "Not applicable: no code revision was reviewed only by finding-aware investigators; this is round 1 at the author's head and all three inquiries were fresh.",
    },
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
        "The pull request is a draft.",
    ],
    "handling_events": [
        "Moriarty corrected a label in its own probe file with sed, not the Edit tool. No target or checkout file was affected.",
        "Moriarty ran mutants in detached worktrees with its own runner, not scripts/run_mutant.py, as the commission prescribed worktrees. The six worktrees are retained with uncommitted edits.",
    ],
}

record = {
    "header": header,
    "findings": findings,
    "errata": [],
    "rulings": rulings,
    "path_to_ready": ["F-1", "F-2", "F-3", "F-4", "F-6", "F-7", "F-9", "F-12"],
    "followups": [],
    "probe_triage": probe_triage,
    "coverage_matrix": coverage_matrix,
    "decision": "CHANGES_REQUIRED",
    "notes": notes,
}
if checker:
    extra = json.load(open(os.path.join(case_dir, "checker-result.json")))
    record["errata"] = extra.get("errata", [])
    record["rulings"] += extra.get("rulings", [])
    notes["decision_check"] = extra["decision_check"]

json.dump(record, open(os.path.join(case_dir, "case.json"), "w"), indent=2, ensure_ascii=False)
print("wrote case.json")
