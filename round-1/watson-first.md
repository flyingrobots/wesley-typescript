# Watson: first deposition (blind reader assessment)

Case: bs-wesley-typescript-pr26-r1-20261210. Phase: first deposition. Plain voice.
Target: flyingrobots/wesley-typescript PR #26 at head 2c10409b82adf2b2e34fa94afe30d5a9cd41589a, base 195c8e28080afb63b20026efb6d798813a27e14a.

## Prior exposure and basis

- No prior exposure to this PR, issue or repository in this context. I read the role packet in full.
- I did not read evidence/holmes or evidence/moriarty.
- I ran no probes. Everything below is SOURCE (reading text) or INFERENCE from that text. Counts and CI results quoted in the PR are REPORTED; I did not re-run them.

## Material read

- PR #26 body, and its comments (CodeRabbit draft notice; owner's red/green comment; Footprint report; owner's Footprint follow-up), via `gh pr view 26 --comments` and `--json body`, retrieved 2026-12-10.
- Issue #19 body via `gh issue view 19`, retrieved 2026-12-10 (the one issue comment was not displayed by that command and was not read).
- `git diff base..head` for README.md, CHANGELOG.md, typescript/schemas/ir.schema.json, typescript/src/generated/ir.ts, typescript/tools/generate-ir.ts, typescript/parity/expectations.json, typescript/test/cli.test.ts, typescript/test/fixtures/schema-directives.graphql.
- README.md lines 1-90 at head.
- Not read: typescript/test/fixtures/schema-directives.ir.json body, CONTRIBUTING.md, .github/workflows/checks.yml, the rest of README/CHANGELOG.

## Audiences and answers

### Maintainer deciding whether to merge

Can I tell what changed and why? Yes. The PR body states the cause (root `additionalProperties: false`, undeclared `schemaDirectives`), the change (vendored schema replaced byte-for-byte with Wesley `713a6cd0`'s, generated types regenerated, generator override, two tests, expectation entry swapped), and the before/after parity summary. The red/green comment shows both new tests failing on the cause the issue names and passing after.

Can I tell whether the Definition of Done holds? Mostly. The regression test red/green is reported. "The parity check passes with the `defect` entry removed" is reported as passing (exit 0, 0 unexpected). One thing I had to work out: the PR does not only remove the `defect` entry, it also adds a new `accepted` entry (`core-ext.graphql`, `le-binary`, `Timestamp`, wesley#1034). The PR body and the owner's comment disclose this and explain why (the schemaDirectives refusal had masked the custom-scalar refusal). As a maintainer I can see it; I have to decide for myself whether "passes with the defect entry removed" is meant to allow adding a new accepted entry. See W-F-1.

Do I need to decide anything? Yes, and the material lets me see it: issue #19 section 3 leaves to the owner whether to wait for a Wesley release that carries `schemaDirectives`. The PR does not wait; it vendors an unreleased schema. The README and the Footprint follow-up say so ("no Wesley release carries it yet"). The PR body does not explicitly say "I chose not to wait for a release" against section 3, but the fact is disclosed. The PR is a draft, so it is not yet asserting readiness.

### Consumer of the Bun target who feeds it Wesley IR

Do I need to change anything? From the README and CHANGELOG: no. IR from Wesley 0.4.0-alpha.2 still validates (the owner's comment states the new schema is a superset; the schema diff adds one optional property). IR from newer Wesley builds that carries `schemaDirectives` is now accepted.

Can I tell what happens to my schema directives? Partly. README line 24-25 says the target "accepts schema-level directives and gives them no meaning". README line 5 says the target "carries directive metadata without interpreting it". Reading both, I would not be sure whether schema-level directives are carried into the output (like other directives, as metadata) or dropped. The test asserts the `--human` outputs are identical with and without `schemaDirectives`, which implies they are dropped from that output. See W-F-2.

Can I tell which Wesley versions are supported? Less clearly than before. The opening line changed from "a Wesley 0.4.0-alpha.2 IR document" to "a Wesley IR document". The detail is two paragraphs down: validation is against Wesley's schema at commit `713a6cd0`. A consumer on released Wesley has to infer from "the 0.4.0-alpha.2 release's plus `schemaDirectives`" that alpha.2 IR still works; it does say this, so I could follow it. A commit hash is not something a release consumer can map to a version, but the sentence about alpha.2 covers that. No wrong action identified.

### Future maintainer re-vendoring the IR schema

Can I tell how to re-vendor? Partly. The generated-file banner and generate-ir.ts now name `713a6cd0`, and the README ties the schema to "the revision the parity check pins". Nothing in the material I read says that the README sentence, the banner string in generate-ir.ts, and the pin in expectations.json must be moved together, or that they are checked to agree. A maintainer who bumps the parity pin without re-vendoring would leave the README's "at `713a6cd0`, the revision the parity check pins" false. See W-F-3.

The generate-ir.ts override comment ("A $ref with a sibling description would otherwise become a copy named DirectiveMap1") explains why the override exists. I could follow it.

## Claims checked by reading

- W-C-1. "The parity check recorded this as a defect for 5 fixtures in both modes (10 cases)." SUPPORTED (SOURCE): the removed expectations entry lists 5 fixtures and modes `models`, `le-binary`.
- W-C-2. Summary arithmetic in README Listing 2 and CHANGELOG: 62 matched + 22 not lowered + 10 accepted = 94; 36 declaration matches + 26 codec matches = 62; 26 + 10 = 36; 22 = 11 refused x 2 modes; README "two of its 10 case lines" matches 10 accepted and 0 defects. SUPPORTED as internal consistency (INFERENCE from the text). The underlying counts are REPORTED, not executed here.
- W-C-3. "It differs from the alpha.2 copy only by `schemaDirectives`." SUPPORTED for the vendored file's diff (SOURCE: the schema diff adds only that property). Byte-identity with Wesley's file at `713a6cd0` is REPORTED.
- W-C-4. "Schema-level directives do not change the generated declarations or codecs, and neither do they in the built-in emitter" (CHANGELOG) / "as the built-in emitters do" (README). The PR body derives this from the 9 of 10 affected cases matching token-for-token. As a reader I accept it as an inference scoped to the fixtures compared; the docs state it generally. INFERENCE; not independently checked. Not raised as a finding because I see no reader action that would go wrong from it.
- W-C-5. The CHANGELOG "Added" bullet's removal of the "One difference is a defect" sub-bullet and rewritten counts are under Unreleased, so rewriting it rather than appending is consistent with an unreleased entry. SOURCE.

## Observations (provisional findings)

### W-F-1. New accepted parity entry alongside the DoD's "defect entry removed"

- Status: HYPOTHESIS (reader-interpretation question, not a defect claim).
- Basis: SOURCE.
- Evidence: issue #19 sections 4 and 7 ("remove the `defect` entry"; "The parity check passes with the `defect` entry removed"); expectations.json diff replaces the defect entry with a new `accepted` entry for `core-ext.graphql` `le-binary`; PR body "Change" bullet 4 and owner comment explain it.
- Impact: maintainer reading the DoD literally may wonder whether adding a new accepted outcome is within scope. The change is disclosed with a reason and a reference to an existing accepted class (wesley#1034), so I did not find that a reader would take a wrong action.
- Severity: INFORMATIONAL. Disclosure: DISCLOSED to the maintainer in the PR body and comment.
- Disposition suggestion: maintainer judgement; next check for Holmes/front office is whether the new entry's message matches what the target actually prints.

### W-F-2. "Carries directive metadata" vs "gives them no meaning" for schema-level directives

- Status: HYPOTHESIS.
- Basis: SOURCE, INFERENCE.
- Evidence: README line 5 "It reads Wesley IR and carries directive metadata without interpreting it."; README lines 24-25 "The target accepts schema-level directives and gives them no meaning"; cli.test.ts asserts identical `--human` output with and without `schemaDirectives`.
- Impact: a consumer who expects schema-level directives to be carried into output as metadata (as line 5 suggests for directives generally) cannot tell from the README that they are absent from output. Possible wrong action: relying on schema directives appearing in generated declarations or JSON Lines output. I did not check the default JSON Lines output; the test covers only `--human` modes.
- Severity: LOW if confirmed. Origin: INTRODUCED wording (line 24-25 is new; line 5 is pre-existing). Disclosure: partial.
- Next check: whether the default (JSON Lines) output or `--schema` output carries `schemaDirectives` anywhere, and whether other directives are carried into output.

### W-F-3. Schema identity in README coupled by prose to the parity pin

- Status: HYPOTHESIS.
- Basis: SOURCE, INFERENCE.
- Evidence: README lines 20-21 "validates the IR against Wesley's IR schema at `713a6cd0`, the revision the parity check pins"; generate-ir.ts banner hard-codes `713a6cd0`; expectations.json holds the pin (README line 64).
- Impact: a future maintainer who moves the parity pin without re-vendoring the schema would make the README sentence false; nothing I read says the three must move together. Affects future maintainers only.
- Severity: LOW. Origin: INTRODUCED (the phrasing "the revision the parity check pins" is new). Prevalence: UNKNOWN; depends on future pin bumps.
- Next check: whether any CI check or CONTRIBUTING guidance ties the vendored schema to the parity pin.

## Limits

- No execution. All test, parity and CI results are REPORTED.
- I did not read CONTRIBUTING.md, the workflow file, the IR fixture JSON, the full README or full CHANGELOG, or the single issue comment.
- I did not compare the vendored schema with Wesley's file; byte-identity is REPORTED.
- The test fixture schema-directives.graphql declares `scalar Timestamp` that no field uses; the test runs `--le-binary` on it and expects success. I noticed this but did not investigate why the unused scalar is present; it does not affect reader-facing text.

## Overall reader result

As maintainer I can follow the change and see what I am being asked to decide (merge an unreleased-schema dependency, accept one new accepted parity entry). As a consumer I know I do not need to change anything; I am slightly unsure whether schema-level directives appear anywhere in output (W-F-2). As a future re-vendorer I can follow the generator change but am not told how the README's revision claim stays true (W-F-3).
