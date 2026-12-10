// Moriarty probe: drives the sealed head's exported compareModules with pairs
// of module texts and checks each pair against an oracle that does not use the
// comparison: the TypeScript parser's syntax diagnostics, the type checker's
// diagnostics, or the value the transpiled module computes at run time.
//
// Run: bun compare-probe.ts   (from any directory)
import ts from "<tmp>/bs-wts-18-head/node_modules/typescript/lib/typescript.js";
import { compareModules } from "<tmp>/bs-wts-18-head/typescript/parity/syntax.ts";

type Oracle = "syntax" | "types" | "runtime" | "text";

function syntaxErrors(text: string): number {
  return ts.transpileModule(text, {
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).diagnostics?.length ?? 0;
}

function typeErrors(text: string): string[] {
  const name = "/probe/module.ts";
  const source = ts.createSourceFile(name, text, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
  const host: ts.CompilerHost = {
    getSourceFile: (file) => (file === name ? source : undefined),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile: () => {},
    getCurrentDirectory: () => "/probe",
    getCanonicalFileName: (file) => file,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (file) => file === name,
    readFile: () => undefined,
  };
  const program = ts.createProgram([name], { noLib: true, noEmit: true, strict: true, types: [] }, host);
  return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)].map(
    (diagnostic) => `TS${diagnostic.code}`,
  );
}

// Evaluates the module as CommonJS and returns JSON of `exports.probe()`,
// or the thrown error's constructor name.
function runtimeValue(text: string): string {
  const js = ts.transpileModule(text, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports: Record<string, unknown> = {};
  try {
    new Function("exports", js)(exports);
    return JSON.stringify((exports.probe as () => unknown)()) ?? "undefined";
  } catch (problem) {
    return `throws ${(problem as Error).constructor.name}`;
  }
}

function observe(oracle: Oracle, text: string): string {
  switch (oracle) {
    case "syntax":
      return `${syntaxErrors(text)} syntax errors`;
    case "types":
      return `type errors [${typeErrors(text).join(",")}]`;
    case "runtime":
      return runtimeValue(text);
    case "text":
      return text;
  }
}

interface Case {
  id: string;
  what: string;
  oracle: Oracle;
  builtIn: string;
  external: string;
}

const cases: Case[] = [
  // Controls: the probe itself must tell a known difference from a known sameness.
  {
    id: "control-different",
    what: "a different number (the comparison must report it)",
    oracle: "runtime",
    builtIn: "export const probe = () => 1;",
    external: "export const probe = () => 2;",
  },
  {
    id: "control-same",
    what: "quote style only (the comparison must ignore it)",
    oracle: "runtime",
    builtIn: "export const probe = () => 'a';",
    external: 'export const probe = () => "a";',
  },
  // Candidates.
  {
    id: "optional-bracket-access",
    what: "`v.id` against `v?.[\"id\"]`",
    oracle: "runtime",
    builtIn: "const read = (v: any) => v.id;\nexport const probe = () => read(undefined);",
    external: 'const read = (v: any) => v?.["id"];\nexport const probe = () => read(undefined);',
  },
  {
    id: "stray-closing-brace",
    what: "a stray `}` after the last declaration",
    oracle: "syntax",
    builtIn: "export interface U { id: string; }\n",
    external: "export interface U { id: string; }\n}\n",
  },
  {
    id: "stray-tokens-between-statements",
    what: "stray `) ]` between two declarations",
    oracle: "syntax",
    builtIn: "export type A = string;\nexport type B = number;\n",
    external: "export type A = string;\n) ]\nexport type B = number;\n",
  },
  {
    id: "conflict-marker",
    what: "an unresolved merge conflict holding another declaration",
    oracle: "syntax",
    builtIn: "export type A = string;\n",
    external: "<<<<<<< HEAD\nexport type A = string;\n=======\nexport type A = number;\n>>>>>>> other\n",
  },
  {
    id: "comment-after-template",
    what: "a `// @ts-expect-error` comment dropped after a template literal with a substitution",
    oracle: "types",
    builtIn: "export const a = `${1}`;\n// @ts-expect-error\nexport const b: number = 'x';\n",
    external: "export const a = `${1}`;\nexport const b: number = 'x';\n",
  },
  {
    id: "comment-after-template-text",
    what: "a different ordinary comment after a template literal with a substitution",
    oracle: "text",
    builtIn: "export const a = `${1}`;\n// Field order is SDL declaration order.\nexport const b = 1;\n",
    external: "export const a = `${1}`;\n// Field order is alphabetical.\nexport const b = 1;\n",
  },
  {
    id: "comment-after-backtick-regex",
    what: "a comment dropped after a regular expression that contains a backtick",
    oracle: "types",
    builtIn: "export const a = /`/;\n// @ts-expect-error\nexport const b: number = 'x';\n",
    external: "export const a = /`/;\nexport const b: number = 'x';\n",
  },
  {
    id: "comment-moved",
    what: "the same `// @ts-expect-error` comment in front of another statement",
    oracle: "types",
    builtIn: "// @ts-expect-error\nexport const a: number = 'x';\nexport const b = 1;\n",
    external: "export const a: number = 'x';\n// @ts-expect-error\nexport const b = 1;\n",
  },
  {
    id: "comment-without-template",
    what: "control for the three above: the same dropped comment with no template literal",
    oracle: "types",
    builtIn: "export const a = '1';\n// @ts-expect-error\nexport const b: number = 'x';\n",
    external: "export const a = '1';\nexport const b: number = 'x';\n",
  },
  {
    id: "wrong-banner",
    what: "a built-in banner that names nothing in the module",
    oracle: "text",
    builtIn: "// ─── type Nothing ─── and any other text ───\nexport type A = string;\n",
    external: "export type A = string;\n",
  },
  {
    id: "array-hole",
    what: "an elided array element",
    oracle: "runtime",
    builtIn: "export const probe = () => [, 1].length;",
    external: "export const probe = () => [1].length;",
  },
  {
    id: "array-trailing-hole",
    what: "a trailing elision",
    oracle: "runtime",
    builtIn: "export const probe = () => [1,,].length;",
    external: "export const probe = () => [1,].length;",
  },
  {
    id: "destructuring-hole",
    what: "a skipped destructuring position",
    oracle: "runtime",
    builtIn: "export const probe = () => { const [, b] = [1, 2]; return b; };",
    external: "export const probe = () => { const [b] = [1, 2]; return b; };",
  },
  {
    id: "comma-expression-arrow",
    what: "parenthesised arrow parameters against a comma expression",
    oracle: "runtime",
    builtIn: "const a = 1, b = 2;\nexport const probe = () => typeof ((a, b) => a);",
    external: "const a = 1, b = 2;\nexport const probe = () => typeof (a, b => a);",
  },
  {
    id: "jsdoc-tag-text",
    what: "JSDoc tag text",
    oracle: "text",
    builtIn: "/** @deprecated use A */\nexport type T = string;\n",
    external: "/** @deprecated use B */\nexport type T = string;\n",
  },
  {
    id: "quoted-proto",
    what: "a quoted `__proto__` key against a shorthand one (different meaning in an object literal)",
    oracle: "runtime",
    builtIn: 'const __proto__ = { x: 1 };\nexport const probe = () => ({ "__proto__": __proto__ } as any).x;',
    external: "const __proto__ = { x: 1 };\nexport const probe = () => ({ __proto__ } as any).x;",
  },
  {
    id: "numeric-spelling",
    what: "the same number spelled two ways (not in the README table, so a difference is the documented answer)",
    oracle: "runtime",
    builtIn: "export const probe = () => 0x10;",
    external: "export const probe = () => 16;",
  },
  {
    id: "both-empty",
    what: "two empty modules",
    oracle: "text",
    builtIn: "",
    external: "",
  },
  {
    id: "both-whitespace",
    what: "an empty module against whitespace",
    oracle: "text",
    builtIn: "",
    external: "\n\n",
  },
  {
    id: "shebang",
    what: "a shebang line",
    oracle: "text",
    builtIn: "#!/usr/bin/env bun\nexport type A = string;\n",
    external: "export type A = string;\n",
  },
];

for (const item of cases) {
  const left = observe(item.oracle, item.builtIn);
  const right = observe(item.oracle, item.external);
  const difference = compareModules(item.builtIn, item.external);
  console.log(
    JSON.stringify({
      id: item.id,
      what: item.what,
      oracle: item.oracle,
      oracleBuiltIn: item.oracle === "text" ? "(the text itself)" : left,
      oracleExternal: item.oracle === "text" ? "(the text itself)" : right,
      oracleSaysDifferent: left !== right,
      compareModules: difference === undefined ? "match" : `differs (${difference.part} ${difference.index})`,
    }),
  );
}
