// Decides whether what the two emitters did for one fixture is what the
// expectations file says they do.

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
  parity: number;
  accepted: number;
  defects: number;
  unexpected: number;
  ok: boolean;
}

export function readExpectations(_text: string): Expectations {
  throw new Error("not implemented");
}

export function judgeCase(
  _fixture: string,
  _mode: Mode,
  _observed: Observed,
  _expectations: Expectations,
): CaseRecord {
  throw new Error("not implemented");
}

// One record for each expectation that names a fixture the run did not see.
export function missingCases(_fixtures: readonly string[], _expectations: Expectations): CaseRecord[] {
  throw new Error("not implemented");
}

export function summarize(_fixtures: number, _records: readonly CaseRecord[]): SummaryRecord {
  throw new Error("not implemented");
}
