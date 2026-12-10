// Checker probe: where do comments sit in the real outputs of Holmes's run at
// the pin, and is JSDoc position compared at statement level?
//
// Run: bun comment-position-probe.ts   (from the checker write directory)
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "<tmp>/bs-wts-18-head/node_modules/typescript/lib/typescript.js";
import { compareModules } from "<tmp>/bs-wts-18-head/typescript/parity/syntax.ts";

const work =
  "<case>/evidence/holmes/work-json";
const banner = /^\/\/(?: ─── .+ ───)?$/u;

// Comments that are not banners, split by whether they start before the first statement.
function placement(text: string): { header: number; later: string[] } {
  const source = ts.createSourceFile("module.ts", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const first = source.statements[0]?.getStart(source) ?? text.length;
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.Standard, text);
  let header = 0;
  const later: string[] = [];
  for (let kind = scanner.scan(); kind !== ts.SyntaxKind.EndOfFileToken; kind = scanner.scan()) {
    if (kind !== ts.SyntaxKind.SingleLineCommentTrivia && kind !== ts.SyntaxKind.MultiLineCommentTrivia) continue;
    const comment = scanner.getTokenText();
    if (banner.test(comment)) continue;
    if (scanner.getTokenStart() < first) header += 1;
    else later.push(comment);
  }
  return { header, later };
}

let pairs = 0;
let filesWithLaterComments = 0;
const examples: string[] = [];
for (const directory of readdirSync(work).sort()) {
  for (const mode of ["models", "le-binary"]) {
    let builtIn: string;
    let external: string;
    try {
      builtIn = readFileSync(join(work, directory, `built-in.${mode}.ts`), "utf8");
      external = readFileSync(join(work, directory, `external.${mode}.ts`), "utf8");
    } catch {
      continue;
    }
    pairs += 1;
    for (const [side, text] of [["built-in", builtIn], ["external", external]] as const) {
      const { later } = placement(text);
      if (later.length > 0) {
        filesWithLaterComments += 1;
        if (examples.length < 5) examples.push(`${directory} ${mode} ${side}: ${later.length} (${later[0]})`);
      }
    }
  }
}
console.log(`pairs with both outputs present\t${pairs}`);
console.log(`files with a non-banner comment at or after the first statement\t${filesWithLaterComments}`);
for (const example of examples) console.log(`  example\t${example}`);

// JSDoc moved between two top-level declarations (the claim in R-8's wording).
const moved = compareModules(
  "/** about A */\nexport type A = string;\nexport type B = string;\n",
  "export type A = string;\n/** about A */\nexport type B = string;\n",
);
console.log(`JSDoc moved between top-level declarations\t${moved === undefined ? "SAME" : `differs: ${moved.part} ${moved.index}`}`);
// A /** */ comment in a place the parser attaches no JSDoc to.
const unattached = compareModules(
  "export type A = /** note */ string | number;\n",
  "export type A = string | /** note */ number;\n",
);
console.log(`/** */ comment moved inside a union type\t${unattached === undefined ? "SAME" : `differs: ${unattached.part} ${unattached.index}`}`);
// Whitespace-only against empty, through the same function R-2 guards.
console.log(`empty against whitespace only\t${compareModules("", "\n\n") === undefined ? "SAME" : "differs"}`);
