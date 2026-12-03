import { describe, expect, test } from "bun:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));
const fixture = new URL("./fixtures/plain-query.json", import.meta.url);

const run = async (args: string[], input?: string) => {
  const child = Bun.spawn([process.execPath, cli, ...args], {
    stdin: input === undefined ? "ignore" : new Blob([input]),
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  return { stdout, stderr, code };
};

describe("standalone TypeScript target", () => {
  test("reads published IR on stdin and emits TypeScript declarations", async () => {
    const input = await Bun.file(fixture).text();
    const result = await run(["--human"], input);
    expect(result.code).toBe(0);
    expect(result.stderr).toBe("");
    const source = ts.createSourceFile("generated.ts", result.stdout, ts.ScriptTarget.Latest);
    const query = source.statements.find(
      (item) => ts.isInterfaceDeclaration(item) && item.name.text === "Query",
    );
    if (!query || !ts.isInterfaceDeclaration(query)) {
      throw new Error("generated source did not contain the Query interface");
    }
    expect(query.members.some((member) => member.name?.getText(source) === "greeting")).toBe(true);
  });

  test("rejects an unsupported version without emitting source", async () => {
    const result = await run([], '{"version":"99.0.0","types":[]}');
    expect(result.code).not.toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("99.0.0");
  });

  test("produces byte-identical output for the same IR file", async () => {
    const first = await run([fileURLToPath(fixture)]);
    const second = await run([fileURLToPath(fixture)]);
    expect(first.code).toBe(0);
    expect(first.stderr).toBe("");
    expect(second).toEqual(first);
    const record: unknown = JSON.parse(first.stdout);
    expect(record).toMatchObject({ kind: "result" });
  });
});
