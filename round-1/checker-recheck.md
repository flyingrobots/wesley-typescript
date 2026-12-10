# Decision recheck: case bs-wts-18-r1

Recommendation: **issue as drafted, after three wording errata**. The decision, CHANGES_REQUIRED, holds, and the path to READY (F-1, F-2, F-3, F-4, F-6, F-7, F-9, F-12; repairs R-1 to R-9, R-11, R-15) is now the minimal set I can derive from the recorded criteria. No rechecked finding, ruling or disposition fails. Three sentences inside repairs and probe links are wrong and should be corrected; none changes a finding, a disposition, the path or the decision, so they need no further recheck if they are applied as written below.

- Written 2026-12-09 (local time) by the decision checker.
- Edition rechecked: `case-draft/CASE_FILE.md`, SHA-256 `9b4dd590847139770031ace68ee89cfe3fac77b0a2bd11f6c430cfd48546decb`, input digest `00886fd3784ca4789ba46c3b3819a4ace1b35586dc469d84c29aa0574ca9dcfe`; `case.json` SHA-256 `f55eb7dab772693e19a9d5ac60cc438aed251555dc5cf9719fcdf42bbda9553d`.
- Compared with the edition I checked first, kept at `case-draft/versions/512cc715…/CASE_FILE.md`, by `diff` of everything after the case header.
- The first check is `evidence/checker/DECISION_CHECK.md`, unchanged.

## Reviewer basis

SEQUENTIAL_SELF_CHECK for the items that adopt my own proposed errata: this recheck continued the context of the first check, so I am checking corrections I proposed. The first check was FRESH_AGENT. I had no part in the investigation, the reconciliation or the revision, and did not write the change. The request for this recheck came from the front office as an agent message; I treated it as the continuation of my assignment, under the same rules.

## What I did

- Read `case-draft/ERRATA.md` (E-1 to E-4) and the full diff between the two editions.
- Reread `~/.agents/TYPESCRIPT.md:1-14` and `TESTING_STANDARDS.md` rule 14; `typescript/test/parity.test.ts:254` and `286-297` at the sealed head; every `as` in that file (`grep`).
- Ran one new probe, `evidence/checker/r15-probe.ts`, with the sealed head's `tsc` (`--noEmit --strict`); output in `r15-probe.out`, exit 2.
- Reused the evidence of the first check for F-4, F-9, RUL-2 and RUL-6; nothing in the target changed.

## Results

| ID | Result | Evidence and reasoning |
| --- | --- | --- |
| F-4 | HOLDS | The decision relevance now gives each part its basis: (a) criterion 2, (c) rule (b), (b) the `README.md:107` sentence under criterion 3. The prevalence line states the floor of 9 pairs and that the executed trigger is F-8's. Each statement matches the first check's evidence (rerun `only-named-fixtures`: 9 pairs, `ok: true`; index probe: exit 0, 9 `external.*.ts` files). |
| F-9 | HOLDS | LOW, REQUIRED_REPAIR, criteria 1 and 3. Reruns P6, P9 and `wrong-banner`; the bare `//` on line 3 of all 36 built-in codec modules. A criterion breach with a named reader meets rules (a) and (b). |
| F-12 | HOLDS | `parity.test.ts:254` is `JSON.parse(JSON.stringify(expectations)) as Record<string, unknown>`; it is the only `as` in the file that is not `as const`. `parity.test.ts:294-295` returns `JSON.parse` output under a declared record type with no validation. `TYPESCRIPT.md:11` and `:10` state both rules. Criterion 5 names that standard, so rule (a) is met; LOW is the lowest severity a required finding can carry, and the impact text says honestly that no wrong result is known. |
| RUL-8 | HOLDS, with a note | "Without a test-code exception" is a reading. `TYPESCRIPT.md:3` says "Tests follow `TESTING_STANDARDS.md`", which the owner could mean as an exemption. The ruling already leaves acceptance to the owner; it should cite that line so the owner sees the question. |
| R-4 | HOLDS | DOC only. The sentence is true of `judge.ts:142-158`: only fixtures the expectations name produce a `missing` record. |
| R-11 | HOLDS | Each clause checked against `syntax.ts`: bare `//` and banners are filtered from the built-in side only (`:18,119`); quoted names and bracket access are normalised in every module (`:41-47,66-71`); the separator after every type member is dropped (`:50-54`). I know of no other widening with an observable effect: array holes, a one-member intersection and a quoted method name are reported as different (first check reruns). |
| R-12 | HOLDS as FOLLOW_UP; **one clause is false** | See erratum A. |
| R-15 | HOLDS as REQUIRED_REPAIR; **its example does not compile** | See erratum B. |
| RUL-2 | HOLDS | MODERATE now rests on (a) and (c), with both investigators' ratings recorded. |
| RUL-6 | HOLDS | The sentence now cites the two checker probes, the merge commit, the passing path and what was not reproduced. Scope note: "none has a syntax diagnostic" was measured on the 125 emitted files of Holmes's run. |
| Path to READY | HOLDS | Eight findings, each CONFIRMED, each tied to a recorded criterion or to rule (b). The required repairs are exactly those with disposition REQUIRED_REPAIR and scope THIS_CHANGE: R-1 to R-9, R-11, R-15. R-12 is listed under F-4 but is FOLLOW_UP. I found no remaining follow-up that breaks a recorded criterion: F-5's counts are true, F-8 and F-10 break no stated claim, and F-11's remaining points are wording. |
| Decision | HOLDS | `Decision: CHANGES_REQUIRED.` No CRITICAL or HIGH finding; no missing decision-critical evidence. |

_Table 1. Recheck results._

## Nothing passed before was changed for the worse

The diff shows changes only in: the counts; F-2, F-3, F-4, F-7, F-9, F-11 and the new F-12; RUL-2, RUL-5, RUL-6 and the new RUL-8 and RUL-9; the path and follow-up lists; coverage limit 1; the inquiry notes; R-2, R-4, R-8, R-9, R-11, R-12 and the new R-15. I read each.

- F-2, F-3, coverage limit 1, RUL-5, R-2, R-8, R-9 and F-7's citation carry the wording I proposed, and each matches its evidence.
- F-1, F-5, F-6, F-8, F-10, R-1, R-3, R-5, R-6, R-7, R-10, R-13, R-14, RUL-1, RUL-3, RUL-4, RUL-7, the probe triage and the coverage matrix are byte-identical to the edition I checked.
- RUL-9 is a new handling event about the front office's own generator. It concerns no target or testimony file and I could not verify it; it does not bear on the decision.
- The findings reckoning (0, 0, 3, 8, 1, 0) matches the twelve findings.

## Errata still needed

A. **R-12, the clause "(Moriarty's reproduction under M-F-5 then exits 1)".** R-12 also says "list fixtures from the commit". With that edit the reproduction lists all 47 fixtures from `HEAD`, compares 53 pairs and exits 0, which is the right result. The clause is true only of the count guard alone. Correction: "(with the count guard alone, Moriarty's reproduction under M-F-5 exits 1; with fixtures listed from the commit it runs all 47 and exits 0)".

B. **R-15, the example "`structuredClone` into a declared `Record<string, unknown>`".** `Expectations` is an interface (`judge.ts:28-32`), and an interface is not assignable to `Record<string, unknown>`. `r15-probe.out`: `error TS2322: Type 'Expectations' is not assignable to type 'Record<string, unknown>'. Index signature for type 'string' is missing`. Correction: "(for example spread a `structuredClone` of `expectations` directly, `{ ...structuredClone(expectations), wesley: … }`, which needs no cast)". That form compiles in the same probe.

C. **P-7 and P-8 still link to R-4.** P-7 ("fewer fixtures than recorded") lists `linked_repairs: ["R-4"]`, and P-8's rationale says "replay evidence for R-4's acceptance check". R-4 is now wording only; the fixture-count guard is in R-12. Correction: link both to R-12. P-7 then guards a follow-up, so its promotion is optional.

Smaller, optional: RUL-8 could cite `TYPESCRIPT.md:3`; the path could list the repair IDs beside the finding IDs so a reader need not derive them; the errata of the first check for P-19, P-5 and the coverage matrix (its items 12 and 13) were not applied and remain open as form points.

## Incomplete checks

- I did not rerun the earlier probes; the target and the evidence are unchanged since the first check.
- R-15's second half (keep parsed lines `unknown` until validated) was read against `parity.test.ts:286-297`, not prototyped.
- This recheck is not a fresh look: a reviewer with no exposure might weigh F-12 or F-4 (c) differently.
