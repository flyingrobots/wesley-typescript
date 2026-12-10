// Checker probe: tests the NEW factual claims inside proposed repairs R-1, R-6
// and R-7. It does not implement or validate a repair. It reads the sealed
// head's TypeScript package and the saved outputs of Holmes's real run.
//
// Run: bun repair-claims-probe.ts   (from the checker write directory)
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "<tmp>/bs-wts-18-head/node_modules/typescript/lib/typescript.js";

const work =
  "<case>/evidence/holmes/work-json";

const parse = (text: string) =>
  ts.createSourceFile("module.ts", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

// The oracle R-6 names: transpileModule's reported diagnostics.
const syntaxErrors = (text: string): number =>
  ts.transpileModule(text, { reportDiagnostics: true }).diagnostics?.length ?? 0;

// The head's comment collection (syntax.ts:83-92), copied to compare against.
function scannerComments(text: string): string[] {
  const comments: string[] = [];
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.Standard, text);
  for (let kind = scanner.scan(); kind !== ts.SyntaxKind.EndOfFileToken; kind = scanner.scan()) {
    if (kind === ts.SyntaxKind.SingleLineCommentTrivia || kind === ts.SyntaxKind.MultiLineCommentTrivia) {
      comments.push(scanner.getTokenText());
    }
  }
  return comments;
}

// One reading of R-7's proposal: leading and trailing comment ranges of every
// token of the parsed file and of the end-of-file token, without duplicates,
// in source order.
function tokenComments(text: string): string[] {
  const source = parse(text);
  const ranges = new Map<number, number>();
  const visit = (node: ts.Node) => {
    if (node.kind >= ts.SyntaxKind.FirstJSDocNode && node.kind <= ts.SyntaxKind.LastJSDocNode) return;
    const children = node.getChildren(source);
    if (children.length === 0 || ts.isToken(node)) {
      for (const range of ts.getLeadingCommentRanges(text, node.getFullStart()) ?? []) ranges.set(range.pos, range.end);
      for (const range of ts.getTrailingCommentRanges(text, node.getEnd()) ?? []) ranges.set(range.pos, range.end);
    }
    for (const child of children) visit(child);
  };
  visit(source);
  return [...ranges.entries()].sort(([a], [b]) => a - b).map(([pos, end]) => text.slice(pos, end));
}

const line = (name: string, value: unknown) => console.log(`${name}\t${JSON.stringify(value)}`);

// R-1: `questionDotToken` is set on an optional bracket access and absent on a plain one.
const access = (text: string) => {
  let found: ts.ElementAccessExpression | undefined;
  const visit = (node: ts.Node) => {
    if (ts.isElementAccessExpression(node)) found = node;
    ts.forEachChild(node, visit);
  };
  visit(parse(text));
  return found?.questionDotToken === undefined ? "absent" : "present";
};
line("R-1 questionDotToken on v?.[\"id\"]", access('export const id = v?.["id"];'));
line("R-1 questionDotToken on v[\"id\"]", access('export const id = v["id"];'));

// R-6: the named oracle reports the cases of F-2.
line("R-6 syntax errors: stray brace", syntaxErrors("export interface U { id: string; }\n}\n"));
line("R-6 syntax errors: stray tokens", syntaxErrors("export type A = string;\n) ]\nexport type B = number;\n"));
line("R-6 syntax errors: unparsable (Holmes P12)", syntaxErrors("export interface {{{"));
line("R-6 syntax errors: valid control", syntaxErrors("export interface U { id: string; }\n"));

// R-7: the token-based collection sees the comments the scanner loses.
const lost: [string, string][] = [
  ["after template", "export const a = `${1}`;\n// @ts-expect-error\nexport const b: number = 'x';\n"],
  ["after backtick regex", "export const a = /`/;\n// @ts-expect-error\nexport const b: number = 'x';\n"],
  ["Holmes P5", "export const a = `${x}'`; // first\n"],
  ["banner pair (existing test)", "/* @generated */\n//\n// ─── type User ───\n\nexport type Id = string;\n"],
  ["JSDoc on a member", "export interface U {\n  /** unit: ms */\n  a: number;\n  b: number;\n}\n"],
  ["comment before end of file", "export type A = string;\n// trailing note\n"],
  ["comment inside an empty interface", "export interface U {\n  // nothing\n}\n"],
];
for (const [name, text] of lost) {
  line(`R-7 ${name}`, { scanner: scannerComments(text), tokens: tokenComments(text) });
}

// The real run: do R-6 and R-7 leave it unchanged?
let files = 0;
let withSyntaxErrors = 0;
let commentListsDiffer = 0;
let comments = 0;
const differing: string[] = [];
for (const directory of readdirSync(work).sort()) {
  for (const name of readdirSync(join(work, directory)).sort()) {
    if (!name.endsWith(".ts")) continue;
    const text = readFileSync(join(work, directory, name), "utf8");
    files += 1;
    if (syntaxErrors(text) > 0) withSyntaxErrors += 1;
    const fromScanner = scannerComments(text);
    const fromTokens = tokenComments(text);
    comments += fromScanner.length;
    if (JSON.stringify(fromScanner) !== JSON.stringify(fromTokens)) {
      commentListsDiffer += 1;
      differing.push(`${directory}/${name}: scanner ${fromScanner.length}, tokens ${fromTokens.length}`);
    }
  }
}
line("real outputs: files read", files);
line("real outputs: files with a syntax diagnostic (R-6)", withSyntaxErrors);
line("real outputs: comments seen by the head's scanner", comments);
line("real outputs: files where the token-based list differs from the scanner list (R-7)", commentListsDiffer);
for (const item of differing.slice(0, 10)) line("  differs", item);
