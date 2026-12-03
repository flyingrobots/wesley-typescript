import { describe, expect, test } from "bun:test";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import ts from "typescript";

import errorSchema from "../schemas/error.json";
import helpSchema from "../schemas/help.json";
import resultSchema from "../schemas/result.json";
import schemaSchema from "../schemas/schema.json";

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

  test("emits collision-free declarations and references for distinct GraphQL names", async () => {
    const enumType = (name: string) => ({
      name,
      kind: "ENUM",
      enumValues: ["VALUE"],
      directives: {},
    });
    const fields = ["get", "_get", "string", "_string", "bigint", "_bigint"].map((base, index) => ({
      name: `field${index}`,
      type: { base, isList: false, nullable: false },
      directives: {},
    }));
    const input = JSON.stringify({
      version: "1.0.0",
      types: [
        enumType("get"),
        enumType("_get"),
        enumType("string"),
        enumType("_string"),
        enumType("bigint"),
        enumType("_bigint"),
        { name: "Model", kind: "OBJECT", fields, directives: {} },
      ],
    });
    const result = await run(["--human"], input);
    expect(result.stderr).toBe("");
    expect(result.code).toBe(0);
    const filename = "generated.ts";
    const options = {
      strict: true,
      noEmit: true,
      types: [],
      target: ts.ScriptTarget.ES2022,
    };
    const host = ts.createCompilerHost(options);
    const readSourceFile = host.getSourceFile;
    host.getSourceFile = (name, language, ...args) =>
      name === filename
        ? ts.createSourceFile(name, result.stdout, language)
        : readSourceFile(name, language, ...args);
    const program = ts.createProgram([filename], options, host);
    const errors = ts.getPreEmitDiagnostics(program).map((error) =>
      ts.flattenDiagnosticMessageText(error.messageText, "\n"),
    );
    expect(errors).toEqual([]);
    const source = program.getSourceFile(filename);
    expect(source?.statements.some(
      (item) => ts.isTypeAliasDeclaration(item) && item.name.text === "get",
    )).toBe(true);
  });

  test("rejects an unsupported version without emitting source", async () => {
    const result = await run([], '{"version":"99.0.0","types":[]}');
    expect(result.code).not.toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("99.0.0");
  });

  test("validates the wire version condition and JSON Lines envelopes", async () => {
    const ajv = new Ajv2020();
    const errors = ajv.compile(errorSchema);
    const results = ajv.compile(resultSchema);
    const help = ajv.compile(helpSchema);
    const schemas = ajv.compile(schemaSchema);
    const unsupported = await run([], '{"version":"1.0.0","types":[],"enumValueDirectives":{}}');
    expect(unsupported.code).not.toBe(0);
    expect(unsupported.stdout).toBe("");
    expect(lines(unsupported.stderr)).toHaveLength(1);
    expect(errors(lines(unsupported.stderr)[0])).toBe(true);

    const supported = await run([], '{"version":"1.1.0","types":[],"enumValueDirectives":{}}');
    expect(supported.code).toBe(0);
    expect(supported.stderr).toBe("");
    expect(lines(supported.stdout)).toHaveLength(1);
    expect(results(lines(supported.stdout)[0])).toBe(true);

    const helpResult = await run(["--help"]);
    const schemaResult = await run(["--schema"]);
    expect(helpResult.code).toBe(0);
    expect(schemaResult.code).toBe(0);
    const [description, ...advertised] = lines(helpResult.stdout);
    expect(help(description)).toBe(true);
    expect(advertised).toHaveLength(4);
    expect(advertised.every((line) => schemas(line))).toBe(true);
    expect(lines(schemaResult.stdout)).toEqual(advertised);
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

function lines(output: string): unknown[] {
  expect(output.endsWith("\n")).toBe(true);
  return output.trimEnd().split("\n").map((line): unknown => JSON.parse(line));
}
