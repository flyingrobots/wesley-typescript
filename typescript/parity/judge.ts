// Decides whether what the two emitters did for one fixture is what the
// expectations file says they do.
import Ajv2020 from "ajv/dist/2020.js";

import expectationsSchema from "../schemas/parity-expectations.json";

export type Mode = "models" | "le-binary";
export const modes: readonly Mode[] = ["models", "le-binary"];

export type Observed =
  | { outcome: "match" }
  | { outcome: "not-lowered" }
  | { outcome: "external-refuses"; message: string }
  | { outcome: "built-in-refuses"; message: string }
  | { outcome: "differs"; detail: string }
  | { outcome: "missing" };

export interface Difference {
  fixtures: string[];
  modes: Mode[];
  outcome: "external-refuses";
  message: string;
  status: "accepted" | "defect";
  reason: string;
  reference: string;
}

export interface Expectations {
  wesley: { repository: string; revision: string };
  notLowered: string[];
  differences: Difference[];
}

export type Expected =
  | { outcome: "match" }
  | { outcome: "not-lowered" }
  | { outcome: "external-refuses"; message: string };

// accepted: an intentional difference. defect: a recorded bug that still
// reproduces. unexpected: anything the expectations file does not say.
export type Verdict = "parity" | "accepted" | "defect" | "unexpected";

const schemaId = <K extends string>(kind: K) =>
  ({ id: `wesley-typescript.parity.${kind}`, version: "1.0.0" }) as const;

export interface CaseRecord {
  _schema: ReturnType<typeof schemaId<"case">>;
  kind: "case";
  fixture: string;
  mode: Mode;
  observed: Observed;
  expected: Expected;
  verdict: Verdict;
  reason?: string;
  reference?: string;
}

export interface SummaryRecord {
  _schema: ReturnType<typeof schemaId<"summary">>;
  kind: "summary";
  fixtures: number;
  cases: number;
  // parity is matched plus notLowered: the pairs of modules that were
  // compared and are the same, and the cases where Wesley lowered nothing,
  // so that no module was compared.
  parity: number;
  matched: number;
  notLowered: number;
  accepted: number;
  defects: number;
  unexpected: number;
  ok: boolean;
}

const validate = new Ajv2020({ allErrors: true, strict: true }).compile<Expectations>(expectationsSchema);

const caseKey = (fixture: string, mode: Mode) => `${fixture} (${mode})`;

export function readExpectations(text: string): Expectations {
  const document: unknown = JSON.parse(text);
  if (!validate(document)) {
    const problems = (validate.errors ?? []).map((error) => `${error.instancePath} ${error.message}`);
    throw new Error(`Invalid parity expectations: ${problems.join("; ")}`);
  }
  const seen = new Set<string>();
  const record = (fixture: string, mode: Mode) => {
    const key = caseKey(fixture, mode);
    if (seen.has(key)) throw new Error(`Invalid parity expectations: ${key} is recorded more than once`);
    seen.add(key);
  };
  for (const fixture of document.notLowered) {
    for (const mode of modes) record(fixture, mode);
  }
  for (const difference of document.differences) {
    for (const fixture of difference.fixtures) {
      for (const mode of difference.modes) record(fixture, mode);
    }
  }
  return document;
}

function recorded(fixture: string, mode: Mode, expectations: Expectations): Difference | undefined {
  return expectations.differences.find(
    (difference) => difference.fixtures.includes(fixture) && difference.modes.includes(mode),
  );
}

function sameOutcome(observed: Observed, expected: Expected): boolean {
  switch (expected.outcome) {
    case "match":
    case "not-lowered":
      return observed.outcome === expected.outcome;
    case "external-refuses":
      return observed.outcome === "external-refuses" && observed.message === expected.message;
    default: {
      const unhandled: never = expected;
      return unhandled;
    }
  }
}

export function judgeCase(
  fixture: string,
  mode: Mode,
  observed: Observed,
  expectations: Expectations,
): CaseRecord {
  const base = { _schema: schemaId("case"), kind: "case", fixture, mode, observed } as const;
  const difference = recorded(fixture, mode, expectations);
  if (difference !== undefined) {
    const expected: Expected = { outcome: difference.outcome, message: difference.message };
    return {
      ...base,
      expected,
      verdict: sameOutcome(observed, expected) ? difference.status : "unexpected",
      reason: difference.reason,
      reference: difference.reference,
    };
  }
  const expected: Expected = {
    outcome: expectations.notLowered.includes(fixture) ? "not-lowered" : "match",
  };
  return { ...base, expected, verdict: sameOutcome(observed, expected) ? "parity" : "unexpected" };
}

// One record for each expectation that names a fixture the run did not see.
export function missingCases(fixtures: readonly string[], expectations: Expectations): CaseRecord[] {
  const seen = new Set(fixtures);
  const named = [
    ...expectations.notLowered.map((fixture) => ({ fixture, modes })),
    ...expectations.differences.flatMap((difference) =>
      difference.fixtures.map((fixture) => ({ fixture, modes: difference.modes })),
    ),
  ];
  return named
    .filter(({ fixture }) => !seen.has(fixture))
    .flatMap(({ fixture, modes: namedModes }) =>
      namedModes.map((mode) => ({
        ...judgeCase(fixture, mode, { outcome: "missing" }, expectations),
        verdict: "unexpected" as const,
      })),
    );
}

export function summarize(fixtures: number, records: readonly CaseRecord[]): SummaryRecord {
  const count = (verdict: Verdict) => records.filter((record) => record.verdict === verdict).length;
  const unexpected = count("unexpected");
  const inParity = (outcome: Observed["outcome"]) =>
    records.filter((record) => record.verdict === "parity" && record.observed.outcome === outcome).length;
  return {
    _schema: schemaId("summary"),
    kind: "summary",
    fixtures,
    cases: records.length,
    parity: count("parity"),
    matched: inParity("match"),
    notLowered: inParity("not-lowered"),
    accepted: count("accepted"),
    defects: count("defect"),
    unexpected,
    ok: unexpected === 0 && records.length > 0,
  };
}
