// Holmes probe: an independent look at the real outputs of the matched cases.
// For every case the real run reported as `match`, it scans both saved modules
// with the TypeScript scanner, writes one token per line (string literals
// reduced to their value; comments and whitespace dropped), and prints the
// statement count and byte size of each side. `diff` over the token files then
// shows every raw token difference the check treated as the same.
// Run: bun tokens.ts <parity.json.out> <work dir> <token output dir>
import ts from "<tmp>/bs-wts-18-head/node_modules/typescript";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const [recordsPath, workDir, outDir] = Bun.argv.slice(2);
if (recordsPath === undefined || workDir === undefined || outDir === undefined) throw new Error("usage");
await mkdir(outDir, { recursive: true });

function tokens(text: string): string[] {
  const out: string[] = [];
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, true, ts.LanguageVariant.Standard, text);
  for (let kind = scanner.scan(); kind !== ts.SyntaxKind.EndOfFileToken; kind = scanner.scan()) {
    out.push(kind === ts.SyntaxKind.StringLiteral ? `STR ${JSON.stringify(scanner.getTokenValue())}` : scanner.getTokenText());
  }
  return out;
}
const statements = (text: string) =>
  ts.createSourceFile("m.ts", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS).statements.length;

const lines = (await Bun.file(recordsPath).text()).split("\n").filter((line) => line.length > 0);
let matched = 0;
for (const line of lines) {
  const record = JSON.parse(line);
  if (record.kind !== "case" || record.observed.outcome !== "match") continue;
  matched += 1;
  const dir = record.fixture.replaceAll("/", "__");
  const builtIn = await Bun.file(join(workDir, dir, `built-in.${record.mode}.ts`)).text();
  const external = await Bun.file(join(workDir, dir, `external.${record.mode}.ts`)).text();
  await Bun.write(join(outDir, `${dir}.${record.mode}.built-in.tokens`), tokens(builtIn).join("\n") + "\n");
  await Bun.write(join(outDir, `${dir}.${record.mode}.external.tokens`), tokens(external).join("\n") + "\n");
  console.log(
    [record.fixture, record.mode, builtIn.length, external.length, statements(builtIn), statements(external), builtIn === external ? "bytes-equal" : "bytes-differ"].join("\t"),
  );
}
console.log(`matched cases examined: ${matched}`);
