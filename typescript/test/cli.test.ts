import { describe, expect, test } from "bun:test";
import { mkdtemp, rmdir, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
        enumType("intrinsic"),
        enumType("_intrinsic"),
        { name: "Alias", kind: "UNION", unionMembers: ["intrinsic"], directives: {} },
        { name: "Model", kind: "OBJECT", fields, directives: {} },
      ],
    });
    const result = await run(["--human"], input);
    expect(result.stderr).toBe("");
    expect(result.code).toBe(0);
    const source = checkModule(result.stdout);
    expect(source?.statements.some(
      (item) => ts.isTypeAliasDeclaration(item) && item.name.text === "get",
    )).toBe(true);
  });

  test("emits bindings from a separate operation listing for a custom root", async () => {
    const operations = new URL("./fixtures/custom-root.operations.json", import.meta.url);
    const ir = new URL("./fixtures/custom-root.ir.json", import.meta.url);
    const result = await run([
      "--human",
      "--operations",
      fileURLToPath(operations),
      fileURLToPath(ir),
    ]);
    expect(result.stderr).toBe("");
    expect(result.code).toBe(0);
    const source = checkModule(result.stdout);
    if (!source) {
      throw new Error("TypeScript did not load the generated module");
    }
    const request = source.statements.find(
      (item) => ts.isInterfaceDeclaration(item) && item.name.text === "QueryOrderRequest",
    );
    if (!request || !ts.isInterfaceDeclaration(request)) {
      throw new Error("generated source did not contain QueryOrderRequest");
    }
    const limit = request.members.find(
      (member) => ts.isPropertySignature(member) && member.name.getText(source) === "limit",
    );
    if (!limit || !ts.isPropertySignature(limit)) {
      throw new Error("generated source did not contain the limit argument");
    }
    expect(limit.questionToken?.getText(source)).toBe("?");
    expect(source.statements.some(
      (item) => ts.isInterfaceDeclaration(item) && item.name.text === "Store",
    )).toBe(true);
    expect(source.statements.some(
      (item) => ts.isTypeAliasDeclaration(item) && item.name.text === "QueryCurrentResponse",
    )).toBe(true);
  });

  test("prints the operation binding golden deterministically and passes strict TypeScript", async () => {
    const args = [
      "--human",
      "--operations",
      fileURLToPath(new URL("./fixtures/operation-bindings.operations.json", import.meta.url)),
      fileURLToPath(new URL("./fixtures/operation-bindings.ir.json", import.meta.url)),
    ];
    const output = await run(args);
    expect(output.code).toBe(0);
    expect(output.stderr).toBe("");
    expect(await run(args)).toEqual(output);
    const golden = new URL("./fixtures/operation-bindings.generated.ts", import.meta.url);
    expect(output.stdout).toBe(await Bun.file(golden).text());
    checkModule(output.stdout);
  });

  test("emits operation codecs from published IR and operation listings", async () => {
    const fixture = (name: string) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
    const args = [
      "--human",
      "--le-binary",
      "--codec-import",
      "./le-runtime.ts",
      "--operations",
      fixture("le-binary.operations.json"),
      fixture("le-binary.ir.json"),
    ];
    const output = await run(args);
    expect(output.stderr).toBe("");
    expect(output.code).toBe(0);
    expect(await run(args)).toEqual(output);
    expect(output.stdout).toBe(
      await Bun.file(new URL("./fixtures/le-binary.generated.ts", import.meta.url)).text(),
    );
    const source = ts.createSourceFile("codecs.ts", output.stdout, ts.ScriptTarget.Latest);
    expect(source.statements.some(
      (item) => ts.isFunctionDeclaration(item) && item.name?.text === "encodeMakeWidgetVars",
    )).toBe(true);
  });

  // schema-directives.ir.json is `wesley schema lower --json --human` of
  // schema-directives.graphql, run by flyingrobots/wesley at 713a6cd0.
  test("emits the same models and codecs whether or not the IR carries schemaDirectives", async () => {
    const withDirectives = await Bun.file(
      new URL("./fixtures/schema-directives.ir.json", import.meta.url),
    ).text();
    const { schemaDirectives, ...rest } = JSON.parse(withDirectives);
    expect(schemaDirectives).toEqual({ wes_package: { name: "test.core" } });
    const withoutDirectives = JSON.stringify(rest);
    for (const args of [["--human"], ["--human", "--le-binary", "--codec-import", "./le-runtime.ts"]]) {
      const output = await run(args, withDirectives);
      expect(output.stderr).toBe("");
      expect(output.code).toBe(0);
      expect(output).toEqual(await run(args, withoutDirectives));
      checkModule(output.stdout);
    }
  });

  test("refuses schemaDirectives that is not a directive map", async () => {
    const input = JSON.stringify({ version: "1.0.0", types: [], schemaDirectives: { wes_package: null } });
    const output = await run(["--human"], input);
    expect(output.code).not.toBe(0);
    expect(output.stdout).toBe("");
    expect(output.stderr).toContain("schemaDirectives");
  });

  test("rejects inconsistent outer-list nullability for models and codecs", async () => {
    const input = JSON.stringify({
      version: "1.1.0",
      types: [{
        name: "Model",
        kind: "OBJECT",
        directives: {},
        fields: [{
          name: "values",
          directives: {},
          type: {
            base: "String",
            isList: true,
            nullable: false,
            listWrappers: [{ nullable: true }],
            leafNullable: false,
          },
        }],
      }],
    });
    for (const args of [[], ["--le-binary"]]) {
      const output = await run(args, input);
      expect(output.code).not.toBe(0);
      expect(output.stdout).toBe("");
      expect(output.stderr).toContain("Inconsistent outer-list nullability");
    }
  });

  test("keeps codec byte buffers distinct from a Uint8Array model", async () => {
    const input = JSON.stringify({
      version: "1.0.0",
      types: [{
        name: "Uint8Array",
        kind: "OBJECT",
        directives: {},
        fields: [{ name: "label", directives: {}, type: { base: "String", nullable: false, isList: false } }],
      }],
    });
    const result = await run(["--human", "--le-binary", "--codec-import", "./le-runtime.ts"], input);
    expect(result.code).toBe(0);
    expect(result.stderr).toBe("");
    const source = checkModule(result.stdout);
    expect(source?.statements.some(
      (item) => ts.isInterfaceDeclaration(item) && item.name.text === "Uint8Array2",
    )).toBe(true);
  });

  test("reports unsupported LE-binary defaults before writing generated source", async () => {
    const fixture = (name: string) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
    const result = await run([
      "--le-binary",
      "--operations",
      fixture("custom-root.operations.json"),
      fixture("custom-root.ir.json"),
    ]);
    expect(result.code).not.toBe(0);
    expect(result.stdout).toBe("");
    const [error] = lines(result.stderr);
    expect(error).toMatchObject({ kind: "error" });
    expect(result.stderr).toContain("Store.order(limit:)");
  });

  test("rejects an operations flag without its own value", async () => {
    const result = await run(["--operations", "--human", fileURLToPath(fixture)]);
    expect(result.code).not.toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr.trim()).toBe("--operations requires a file path");
  });

  test("checks operation option values before displaying help", async () => {
    for (const args of [["--help", "--operations"], ["--operations", "--help"]]) {
      const result = await run(["--human", ...args]);
      expect(result.code).not.toBe(0);
      expect(result.stdout).toBe("");
      expect(result.stderr.trim()).toBe("--operations requires a file path");
    }
  });

  test("rejects operation listings with invalid references or duplicate arguments", async () => {
    const ir = fileURLToPath(new URL("./fixtures/custom-root.ir.json", import.meta.url));
    const dir = await mkdtemp(join(tmpdir(), "wesley-typescript-operations-"));
    const listing = join(dir, "operations.json");
    const id = { name: "id", type: { base: "ID", nullable: false, isList: false }, directives: {} };
    const operation = {
      operationType: "QUERY", rootTypeName: "Store", fieldName: "order", directives: {},
      resultType: { base: "Order", nullable: true, isList: false },
      arguments: [id],
    };
    try {
      for (const [invalid, message] of [
        [{ ...operation, resultType: { ...operation.resultType, base: "MissingType" } }, "MissingType"],
        [{ ...operation, arguments: [id, id] }, "Duplicate argument id"],
        [{ ...operation, resultType: { ...operation.resultType, base: "String" } }, "Result type"],
        [{
          ...operation,
          arguments: [
            { ...id, type: { ...id.type, base: "Int" } },
            { ...id, name: "limit", type: { ...id.type, base: "Int" }, defaultValue: 10 },
          ],
        }, "Operation arguments"],
      ] as const) {
        await Bun.write(listing, JSON.stringify([invalid]));
        const result = await run(["--human", "--operations", listing, ir]);
        expect(result.code).not.toBe(0);
        expect(result.stdout).toBe("");
        expect(result.stderr).toContain(message);
      }
    } finally {
      await unlink(listing);
      await rmdir(dir);
    }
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

function checkModule(text: string): ts.SourceFile | undefined {
  const filename = fileURLToPath(new URL("./fixtures/generated.ts", import.meta.url));
  const options = {
    strict: true,
    noEmit: true,
    allowImportingTsExtensions: true,
    types: [],
    target: ts.ScriptTarget.ES2022,
  };
  const host = ts.createCompilerHost(options);
  const readSourceFile = host.getSourceFile;
  host.getSourceFile = (name, language, ...args) =>
    name === filename
      ? ts.createSourceFile(name, text, language)
      : readSourceFile(name, language, ...args);
  const program = ts.createProgram([filename], options, host);
  const errors = ts.getPreEmitDiagnostics(program).map((error) =>
    ts.flattenDiagnosticMessageText(error.messageText, "\n"),
  );
  expect(errors).toEqual([]);
  return program.getSourceFile(filename);
}
