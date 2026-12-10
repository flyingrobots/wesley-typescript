// Runs both emitters over every fixture through ports, so the comparison
// itself never touches a process or the filesystem.
import { judgeCase, missingCases, modes, summarize } from "./judge.ts";
import type { CaseRecord, Expectations, Mode, Observed, SummaryRecord } from "./judge.ts";
import { compareModules } from "./syntax.ts";

export type Emitted = { ok: true; output: string } | { ok: false; message: string };
export type Inputs = { ok: true; ir: string; operations: string } | { ok: false; message: string };

export interface ParityPorts {
  // Paths of the GraphQL fixtures, relative to the Wesley checkout.
  fixtures(): Promise<string[]>;
  // The IR and operation listing Wesley lowers a fixture to. The run does
  // not read either value; it hands both back to `external`, so an adapter
  // may return the documents or the paths of files that hold them.
  inputs(fixture: string): Promise<Inputs>;
  builtIn(fixture: string, mode: Mode): Promise<Emitted>;
  external(inputs: { ir: string; operations: string }, mode: Mode): Promise<Emitted>;
}

async function observe(
  ports: ParityPorts,
  fixture: string,
  mode: Mode,
  inputs: Inputs,
): Promise<Observed> {
  const builtIn = await ports.builtIn(fixture, mode);
  if (!inputs.ok) {
    return builtIn.ok
      ? { outcome: "external-refuses", message: `Wesley produced no IR: ${inputs.message}` }
      : { outcome: "not-lowered" };
  }
  // A refusal by both emitters of a schema Wesley lowers has not been seen.
  // It is reported as a built-in refusal so that someone looks at it.
  if (!builtIn.ok) return { outcome: "built-in-refuses", message: builtIn.message };
  const external = await ports.external(inputs, mode);
  if (!external.ok) return { outcome: "external-refuses", message: external.message };
  const difference = compareModules(builtIn.output, external.output);
  if (difference === undefined) return { outcome: "match" };
  const { part, index, builtIn: ours, external: theirs } = difference;
  if (part === "empty") {
    return { outcome: "differs", detail: "both modules are empty, so nothing was compared" };
  }
  const where = part === "syntax" ? "syntax error" : `${part} ${index}`;
  return {
    outcome: "differs",
    detail: `${where}: built-in \`${ours}\`, external \`${theirs}\``,
  };
}

export async function* runParity(
  ports: ParityPorts,
  expectations: Expectations,
): AsyncGenerator<CaseRecord | SummaryRecord> {
  const fixtures = await ports.fixtures();
  const records: CaseRecord[] = [];
  for (const fixture of fixtures) {
    const inputs = await ports.inputs(fixture);
    for (const mode of modes) {
      const record = judgeCase(fixture, mode, await observe(ports, fixture, mode, inputs), expectations);
      records.push(record);
      yield record;
    }
  }
  for (const record of missingCases(fixtures, expectations)) {
    records.push(record);
    yield record;
  }
  yield summarize(fixtures.length, records);
}
