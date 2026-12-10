// Runs both emitters over every fixture through ports, so the comparison
// itself never touches a process or the filesystem.
import type { CaseRecord, Expectations, Mode, SummaryRecord } from "./judge.ts";

export type Emitted = { ok: true; output: string } | { ok: false; message: string };
export type Inputs = { ok: true; ir: string; operations: string } | { ok: false; message: string };

export interface ParityPorts {
  // Paths of the GraphQL fixtures, relative to the Wesley checkout.
  fixtures(): Promise<string[]>;
  // The IR and operation listing Wesley lowers a fixture to.
  inputs(fixture: string): Promise<Inputs>;
  builtIn(fixture: string, mode: Mode): Promise<Emitted>;
  external(inputs: { ir: string; operations: string }, mode: Mode): Promise<Emitted>;
}

export async function* runParity(
  _ports: ParityPorts,
  _expectations: Expectations,
): AsyncGenerator<CaseRecord | SummaryRecord> {
  throw new Error("not implemented");
}
