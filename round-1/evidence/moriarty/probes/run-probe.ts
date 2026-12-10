// Moriarty probe: drives the sealed head's exported runParity with in-memory
// ports and the committed expectations file, and counts how many times a pair
// of modules reached the comparison (both emitters returned output).
//
// Oracle for each scenario: the number of pairs handed to the comparison and
// their content, counted by the ports themselves, not by the code under test.
//
// Run: bun run-probe.ts
import { readExpectations } from "<tmp>/bs-wts-18-head/typescript/parity/judge.ts";
import type { Expectations } from "<tmp>/bs-wts-18-head/typescript/parity/judge.ts";
import { runParity } from "<tmp>/bs-wts-18-head/typescript/parity/run.ts";
import type { ParityPorts } from "<tmp>/bs-wts-18-head/typescript/parity/run.ts";

const committed = readExpectations(
  await Bun.file(
    "<tmp>/bs-wts-18-head/typescript/parity/expectations.json",
  ).text(),
);

interface Scenario {
  id: string;
  what: string;
  expectations: Expectations;
  fixtures: string[];
  // What both emitters print when they succeed.
  builtInText: string;
  externalText: string;
  // Whether every Wesley command fails (a binary that cannot run anything).
  everythingRefuses?: boolean;
}

const named = [
  ...committed.notLowered,
  ...committed.differences.flatMap((difference) => difference.fixtures),
];
const bothModes = committed.differences
  .filter((difference) => difference.modes.length === 2)
  .flatMap((difference) => difference.fixtures);

const scenarios: Scenario[] = [
  {
    id: "no-fixtures-committed-expectations",
    what: "the fixture listing is empty",
    expectations: committed,
    fixtures: [],
    builtInText: "export type A = string;\n",
    externalText: "export type A = string;\n",
  },
  {
    id: "no-fixtures-empty-expectations",
    what: "the fixture listing and the expectations are both empty",
    expectations: { ...committed, notLowered: [], differences: [] },
    fixtures: [],
    builtInText: "export type A = string;\n",
    externalText: "export type A = string;\n",
  },
  {
    id: "only-named-fixtures",
    what: "the listing holds only the 24 fixtures the expectations name; the 22 that should match are gone",
    expectations: committed,
    fixtures: named,
    builtInText: "export type A = string;\n",
    externalText: "export type A = string;\n",
  },
  {
    id: "only-unlowered-and-defect-fixtures",
    what: "expectations that record only unlowered fixtures and both-mode refusals, and a listing of exactly those",
    expectations: {
      ...committed,
      differences: committed.differences.filter((difference) => difference.modes.length === 2),
    },
    fixtures: [...committed.notLowered, ...bothModes],
    builtInText: "export type A = string;\n",
    externalText: "export type A = string;\n",
  },
  {
    id: "empty-outputs",
    what: "both emitters exit successfully and print nothing, for an unrecorded fixture",
    expectations: { ...committed, notLowered: [], differences: [] },
    fixtures: ["a.graphql", "b.graphql"],
    builtInText: "",
    externalText: "",
  },
  {
    id: "everything-refuses",
    what: "every Wesley command fails, as with a binary that cannot run",
    expectations: committed,
    fixtures: named,
    builtInText: "",
    externalText: "",
    everythingRefuses: true,
  },
];

function messageFor(expectations: Expectations, fixture: string, mode: string): string | undefined {
  return expectations.differences.find(
    (difference) => difference.fixtures.includes(fixture) && (difference.modes as string[]).includes(mode),
  )?.message;
}

for (const scenario of scenarios) {
  const compared: { builtIn: string; external: string }[] = [];
  const lastBuiltIn = new Map<string, string>();
  const ports: ParityPorts = {
    fixtures: async () => scenario.fixtures,
    inputs: async (fixture) =>
      scenario.everythingRefuses || scenario.expectations.notLowered.includes(fixture)
        ? { ok: false, message: "refused" }
        : { ok: true, ir: fixture, operations: "[]" },
    builtIn: async (fixture, mode) => {
      if (scenario.everythingRefuses || scenario.expectations.notLowered.includes(fixture)) {
        return { ok: false, message: "refused" };
      }
      lastBuiltIn.set(`${fixture} ${mode}`, scenario.builtInText);
      return { ok: true, output: scenario.builtInText };
    },
    external: async ({ ir }, mode) => {
      const message = messageFor(scenario.expectations, ir, mode);
      if (message !== undefined) return { ok: false, message };
      compared.push({ builtIn: lastBuiltIn.get(`${ir} ${mode}`) ?? "", external: scenario.externalText });
      return { ok: true, output: scenario.externalText };
    },
  };
  let summary: unknown;
  for await (const record of runParity(ports, scenario.expectations)) {
    if (record.kind === "summary") summary = record;
  }
  console.log(
    JSON.stringify({
      id: scenario.id,
      what: scenario.what,
      pairsCompared: compared.length,
      nonEmptyPairsCompared: compared.filter((pair) => pair.builtIn.length > 0 && pair.external.length > 0).length,
      summary,
    }),
  );
}
