# Watson: recall (Repair Menu and Probe Triage)

Case: bs-wesley-typescript-pr26-r1-20261210. Head 2c10409b82adf2b2e34fa94afe30d5a9cd41589a. Plain voice.
The first deposition (WATSON_FIRST.md) is frozen and has not been changed. In this context I wrote it, and I continued in the same context for recall.

## Inputs read for recall

- evidence/holmes/HOLMES.md, evidence/moriarty/MORIARTY.md, evidence/front_office/directive-output-probe.md, PROVISIONAL_ADJUDICATION.md (F-1..F-6).
- CHANGELOG.md L1-42 at head (to confirm F-1 and see the operation-metadata entry).
- `grep -n directives typescript/src/models.ts` at head: one hit, L202 `factory.createPropertyAssignment("directives", jsonLiteral(operation.directives))`.
- No new execution. Everything below is SOURCE, or REPORTED from the testimonies.

## Audience check

- **Maintainer / owner (merge decision).** Both parts of the DoD are met on executed evidence from two investigators: red to green, and parity exit 0 with 0 known defects. There is no required repair. One decision is still the owner's: F-3, vendoring an unreleased Wesley schema (issue #19 section 3). The PR is a draft, and taking it out of draft is also an owner action.
- **Users of the Bun target.** Nothing to do. The schema only widens. H-C-17 shows every document that was valid before is still valid. Moriarty M-A-7 shows the output is unchanged by `schemaDirectives` for `--human`, the default JSON Lines output and `--operations`, in both modes. The remaining effects on readers are documentation clarity: F-1 and F-6.
- **Future maintainers re-vendoring the schema.** There are two hazards, both latent today: F-2 (the generator override) and F-5 (the README ties the schema to the pin only in prose). Their repairs are R-2 and R-3. Neither is required for this change.

## Disposition review of F-1..F-6

- **F-1 (CHANGELOG L20 "validates Wesley 0.4.0-alpha.2 IR"): agree, LOW, FOLLOW_UP.**
  - I confirmed by reading (CHANGELOG.md L20-21 at head). The line is true, because the new schema is a superset. So acceptance criterion 5 ("accurate") is not violated.
  - The Fixed entry at L40 in the same Unreleased section states the new schema, so a release-notes reader is corrected 20 lines later.
  - I can name no wrong action, so this does not meet REQUIRED_REPAIR.
- **F-2 (generator pins `DirectiveMap`): agree, INFORMATIONAL, FOLLOW_UP.** The trigger is a hypothetical future re-vendor, and Ajv validation would stay correct.
- **F-3 (unreleased schema): agree, ACCEPTED as a reviewer matter.**
  - The decision statement must name it as the owner's open choice under issue #19 section 3.
  - It is not a user acceptance of a HIGH finding, and none is needed, because the finding is INFORMATIONAL.
- **F-4 (new `accepted` parity entry): agree, ACCEPTED.**
  - Basis: the DoD's words, "passes with the `defect` entry removed", are satisfied.
  - Moriarty's control run (M-A-6: head code with the base expectations exits 1 with 10 unexpected) shows the new entry is needed. It records an existing class (wesley#1034) that the old refusal had hidden.
  - It is disclosed in the PR body and the comment.
- **F-5 (README "the revision the parity check pins"): agree, LOW, FOLLOW_UP.** The README sentence is true today: Holmes X9 found the schema byte-identical at the pin. Nothing goes wrong until someone moves the pin.
- **F-6 (W-F-2): I recommend correcting the stated basis. The outcome does not change.**
  - The adjudication withdraws F-6 because "no directive of any level appears in --human or JSON Lines output".
  - The front-office probe did not pass `--operations`. With `--operations`, operation directives are carried into operation metadata: models.ts L202, and CHANGELOG L27-29 "quotes its directive keys". So README L5 ("carries directive metadata") is accurate for operation directives.
  - Schema-level directives are not carried in any mode tried, `--operations` included (Moriarty M-A-7).
  - So the reader's question I raised is real but narrow. README L5 is about directives in general and L24 says schema directives get "no meaning". A reader cannot tell from the two together that schema directives never reach the output.
  - I found no reader who would take a wrong action. Nothing in the README invites anyone to rely on schema directives in the output, and issue #19 puts giving them meaning out of scope.
  - **Recommendation:** record an erratum on the withdrawal basis ("probe omitted `--operations`; operation directives are carried; schema directives are not"). Then either keep F-6 WITHDRAWN on that corrected basis, or re-mark it CONFIRMED, INFORMATIONAL, ACCEPTED. Either way it has no effect on the decision.

No finding needs a REQUIRED_REPAIR, and I see none that should move to INVESTIGATE. Nothing here is CRITICAL or HIGH.

## Repair Menu

Repairs are ordered by impact, then by yield per effort. All are PROPOSED and none is validated. All are FOLLOW_UP. Any of them can be folded into PR #26 if the owner chooses, and that is not required for READY.

### R-1. CHANGELOG: drop the stale version qualifier

- **Findings:** F-1.
- **Type:** CHANGELOG.
- **Concrete edit:** in CHANGELOG.md L20, replace "A standalone Bun program validates Wesley 0.4.0-alpha.2 IR from a file or standard input" with "A standalone Bun program validates Wesley IR from a file or standard input".
- **Audience:** users and maintainers reading the Unreleased notes.
- **Rationale:** this matches README L10, which the PR already changed in the same way. The Fixed entry at L40 then carries the exact schema identity.
- **Effort:** about 2 minutes. It assumes no other alpha.2 mentions need to change. Moriarty M-A-9's grep found only README L22, which is accurate, and this line.
- **Disposition / scope:** FOLLOW_UP / FOLLOW_UP. The owner may fold it into this change.
- **Dependencies:** none.
- **Acceptance check:** a search of the head tree for `0.4.0-alpha.2` lists only README L22 and CHANGELOG L40, both of which describe the schema as alpha.2 plus `schemaDirectives`.
- **New-claim check:** "validates Wesley IR" is unqualified, as README L10 is. L40 qualifies it in the same section. I add no new factual claim.
- **Validation:** PROPOSED.

### R-2. Tie the vendored schema to the parity pin, or stop asserting they are tied

- **Findings:** F-5.
- **Options:** two. Either is enough. R-2a is the cheaper one.

**R-2a (DOC).**
- **Concrete edit:** reword README L20-21 to say the target validates against "Wesley's IR schema at `713a6cd0`". Then either drop ", the revision the parity check pins", or add one sentence: when the parity pin in `typescript/parity/expectations.json` moves, re-vendor `typescript/schemas/ir.schema.json` from that revision, run `bun run generate:ir`, and update the banner in `typescript/tools/generate-ir.ts`.
- **Audience:** future maintainers re-vendoring the schema.
- **Rationale:** the README sentence then stays true after a pin bump, or tells the maintainer what to move with it.
- **Effort:** about 10 minutes.
- **New-claim check:** the re-vendor steps have to match the real generator and CI. `generate:ir` exists (Holmes X5), and the banner is a literal string in generate-ir.ts L36 (front-office `git grep`).

**R-2b (CI).**
- **Concrete edit:** in the `parity` job of `.github/workflows/checks.yml`, after Wesley is checked out at the pin, compare `typescript/schemas/ir.schema.json` with `$WESLEY_REPO/schemas/ir.schema.json`, for example with `cmp`, and fail on any difference.
- **Audience:** maintainers.
- **Rationale:** it enforces the agreement between the schema and the pin that the README asserts. It compares two data files and does not search any documentation for a string.
- **Effort:** about 15-30 minutes, including one CI run.
- **Dependency:** the parity job's checkout path. I have not checked it.
- **Limit:** it does not keep the literal `713a6cd0` in README prose current. Pair it with R-2a's wording if that matters.

**Both options:**
- **Disposition / scope:** FOLLOW_UP / FOLLOW_UP.
- **Acceptance check (R-2b):** change one byte of the vendored schema on a throwaway branch and the parity job fails. Restore it and the job passes.
- **Validation:** PROPOSED.

### R-3. Generator: fail loudly if `schemaDirectives` stops being a DirectiveMap reference

- **Findings:** F-2.
- **Type:** CODE.
- **Concrete edit:** in `typescript/tools/generate-ir.ts`, before the override, check that `schema.properties.schemaDirectives.$ref === "#/definitions/DirectiveMap"`. If it is not, throw an error that names the property. Keep the override as it is.
- **Audience:** future maintainers re-vendoring.
- **Rationale:** it turns the silent type drift that Holmes H-F-3 and Moriarty M-A-10 describe into a CI failure in the existing `generate:ir` drift step.
- **Effort:** about 10 minutes.
- **Disposition / scope:** FOLLOW_UP / FOLLOW_UP. The finding is INFORMATIONAL, so this cannot be REQUIRED_REPAIR.
- **Dependencies:** none.
- **Acceptance check:** point the vendored `schemaDirectives` `$ref` at another definition in a throwaway worktree, and `bun run generate:ir` exits non-zero with a message naming `schemaDirectives`. On the real schema, `generate:ir` leaves `ir.ts` unchanged.
- **Validation:** PROPOSED.

### R-4 (optional). README: say where schema-level directives go

- **Findings:** F-6, if it is re-marked CONFIRMED and INFORMATIONAL. Optional either way.
- **Type:** DOC.
- **Concrete edit:** in README L24-25, replace "The target accepts schema-level directives and gives them no meaning" with "The target validates schema-level directives and leaves them out of its output".
- **Audience:** users of the Bun target.
- **Rationale:** it removes the tension with L5 ("carries directive metadata"), which is true for operation directives.
- **New-claim check:** "leaves them out of its output" is supported for `--human`, JSON Lines and `--operations`, in both modes, on Moriarty's M-A-7 inputs and the test fixture. That is finite evidence and not a universal guarantee. The code does not read `schemaDirectives` at all (H-C-10, M-A-7 source check), so the claim holds by construction for the current source.
- **Effort:** about 5 minutes.
- **Disposition / scope:** FOLLOW_UP or ACCEPTED, at the front office's choice / FOLLOW_UP.
- **Validation:** PROPOSED.

No repair is proposed for F-3, which is the owner's decision, or for F-4, which is ACCEPTED with a stated basis.

## Probe Triage

| ID | Originating attempt / artifacts | Intended contract | Disposition | Rationale |
| --- | --- | --- | --- | --- |
| P-1 | Holmes X1 / H-A-1; Moriarty M-A-2 (`red-9f67064.junit.xml`) | Regression tests fail before the fix for the named cause (DoD part 1) | ARCHIVE | Historical reproduction of RED. The tests themselves are already maintained in `cli.test.ts`. |
| P-2 | Moriarty M-A-3 `schema-omits-schema-directives` (sha256 fe3a02fa…), Holmes X7 `vendored-schema-without-schema-directives` | Tests and parity detect loss of the schema property | ARCHIVE | Mutation calibration of tests and a CI parity job that already exist. Both killed. Different names for different patches, as the mutant rules require. Neither was run through `run_mutant.py`, so there is no result.json. |
| P-3 | Moriarty M-A-4 `schema-directives-accept-anything` (sha256 032a49ec…) | Malformed `schemaDirectives` refused | ARCHIVE | Killed by the existing second test. Calibration only. |
| P-4 | Moriarty M-A-5 `generate-ir-without-directive-map-override` | The override prevents `DirectiveMap1` | ARCHIVE | CI's `generate:ir` + `git diff --exit-code` step already guards this. The step was not run (INFERENCE). |
| P-5 | Holmes X6, Moriarty M-A-6 parity at head; Moriarty base-expectations control | Parity passes with the defect entry removed; a stale entry fails | ARCHIVE | The CI `parity` job expresses the contract. The control shows that judge.ts turns a stale entry into `unexpected`. |
| P-6 | Holmes X8 / H-A-3 (`lower-fixture.sh`, `lowered-schema-directives.ir.json`) | The fixture is real Wesley output | ARCHIVE | One-time provenance check. The test comment records its origin. |
| P-7 | Holmes X9/X10, Moriarty M-A-1 (schema byte identity and alpha.2 diff) | Vendored schema = Wesley's schema at the pin | RETAIN_IN_SPECIALIZED_SUITE (PROPOSED, FOLLOW_UP, linked to R-2b) | This is the agreement F-5 says nothing enforces. Its home would be the parity CI job, which already checks out Wesley at the pin. The oracle (byte equality with the pinned upstream file) follows from the README's own claim and not from the implementation. The mutation check is in R-2b's acceptance check and is not yet done. |
| P-8 | Moriarty M-A-7 p2-mixed / p3-nodirs (version 1.1.0, repeatable arrays, `true`, null and list arguments, `--operations`, JSON Lines, built-in emitter comparison) | Output invariant to `schemaDirectives` across DirectiveMap shapes | ARCHIVE | The only code path is Ajv validation followed by no reads, so the output is invariant by construction. A maintained test of more shapes would mostly test Ajv and the vendored DirectiveMap, not target behaviour. The existing fixture test covers the contract in issue 2b. Low yield for the maintenance cost. |
| P-9 | Moriarty M-A-7 p1-mixed (`p1-mixed.lower.err`) | None (setup failure) | ARCHIVE | Faulty probe: an invalid schema. It establishes nothing and is kept as a correction record. |
| P-10 | Moriarty M-A-8 (Ajv strict mode, `$ref` sibling) | No warning on valid input | ARCHIVE | The existing test already asserts empty stderr on a valid run. |
| P-11 | Holmes H-A-6; Moriarty M-A-6 grep of the built-in `core-ext` module | PR claim that the built-in emitter calls undefined `_encTimestamp`/`_decTimestamp` | ARCHIVE | Supports F-4's basis. This is about upstream behaviour, tracked in wesley#1034. |
| P-12 | Front-office `directive-output-probe.md` | Whether directives appear in output | ARCHIVE | Investigative. Its scope is narrower than its stated conclusion: it did not use `--operations`. See the F-6 recommendation. |

## Path to READY (Watson's view; the front office decides)

Under the records rules, no required repair or investigation stands between this head and READY:
- Both DoD parts are established by execution.
- There is no CRITICAL or HIGH finding.
- All repairs are FOLLOW_UP.

The decision statement should still name two things:
- the owner's open choice under issue #19 section 3 (F-3);
- coverage limits: one Wesley revision, the Rust job as REPORTED CI only, and the draft status.

## Limits

- No execution in recall. Effort estimates assume familiarity with the repository.
- I did not read checks.yml, so R-2b's placement inside the parity job is not checked.
- In the first deposition I wrote, and in the triage above, P-8's coverage is described from Moriarty's report and was not reproduced.
