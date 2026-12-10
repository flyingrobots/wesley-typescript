// Holmes probe: calls the sealed head's compareModules and runParity directly.
// Run: bun <this file>   (cwd: the head worktree)
// Oracle: each pair below differs in something Table 1 of the README does not
// list, so the README contract ("Every other token and every other comment
// must be identical, in the same order") requires a difference to be reported.
import { compareModules } from "<tmp>/bs-wts-18-head/typescript/parity/syntax.ts";
import { runParity } from "<tmp>/bs-wts-18-head/typescript/parity/run.ts";
import type { ParityPorts } from "<tmp>/bs-wts-18-head/typescript/parity/run.ts";
import type { Expectations } from "<tmp>/bs-wts-18-head/typescript/parity/judge.ts";

const mustDiffer: [string, string, string][] = [
  ["P1 optional chain vs plain access", "export const id = v.id;", 'export const id = v?.["id"];'],
  ["P1b optional chain, both dotted (control)", "export const id = v.id;", "export const id = v?.id;"],
  [
    "P3 line comment moved to another declaration",
    "// about A\nexport type A = string;\nexport type B = string;\n",
    "export type A = string;\n// about A\nexport type B = string;\n",
  ],
  [
    "P3b line comment moved to another member",
    "export interface U {\n  // unit: ms\n  a: number;\n  b: number;\n}\n",
    "export interface U {\n  a: number;\n  // unit: ms\n  b: number;\n}\n",
  ],
  [
    "P3c JSDoc moved to another member (control)",
    "export interface U {\n  /** unit: ms */\n  a: number;\n  b: number;\n}\n",
    "export interface U {\n  a: number;\n  /** unit: ms */\n  b: number;\n}\n",
  ],
  ["P4 array hole", "export const a = [1, , 2];", "export const a = [1, 2];"],
  [
    "P5 comment hidden after a template tail containing a quote",
    "export const a = `${x}'`; // first\n",
    "export const a = `${x}'`; // second\n",
  ],
  [
    "P5b same comments without the template (control)",
    "export const a = 1; // first\n",
    "export const a = 1; // second\n",
  ],
  ["P6 bare // comment that is not a section separator", "export type A = string;\n//\n", "export type A = string;\n"],
  ["P7 intersection vs union of one", "export type A = | B;", "export type A = & B;"],
  ["P8 non-null vs plain", "export const a = v.id;", "export const a = v!.id;"],
  ["P9 comma vs semicolon between type members", "export type A = { a: string, b: string };", "export type A = { a: string; b: string; };"],
  ["P10 parenthesized arrow params with types", "export const f = (r: Reader) => r;", "export const f = r => r;"],
  ["P11 quoted method name vs property", "export interface U { 'a'(): void }", "export interface U { a(): void }"],
  ["P12 both sides unparsable and identical", "export interface {{{", "export interface {{{"],
];

const rows = mustDiffer.map(([name, builtIn, external]) => {
  const result = compareModules(builtIn, external);
  return { name, reported: result === undefined ? "SAME (no difference reported)" : `differs: ${result.part} ${result.index}` };
});
for (const row of rows) console.log(`${row.name}\t${row.reported}`);

// Empty and comment-only modules.
console.log(`E1 both empty\t${JSON.stringify(compareModules("", "") ?? "SAME")}`);
console.log(`E2 built-in empty, external one declaration\t${JSON.stringify(compareModules("", "export type A = string;") ?? "SAME")}`);

// A whole run in which both emitters "succeed" with empty output for every fixture.
const expectations: Expectations = {
  wesley: { repository: "example/wesley", revision: "0".repeat(40) },
  notLowered: [],
  differences: [],
};
const emptyPorts: ParityPorts = {
  fixtures: async () => ["a.graphql", "b.graphql"],
  inputs: async (fixture) => ({ ok: true, ir: fixture, operations: "[]" }),
  builtIn: async () => ({ ok: true, output: "" }),
  external: async () => ({ ok: true, output: "" }),
};
for await (const record of runParity(emptyPorts, expectations)) {
  if (record.kind === "summary") console.log(`E3 run with empty output from both emitters\t${JSON.stringify(record)}`);
}
